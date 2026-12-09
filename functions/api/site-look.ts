/**
 * GET /api/site-look?site=<domain>: finds a business's logo and brand color on its own homepage, for
 * /build-your-hq, which puts them on the HQ demo it frames while the visitor builds. Returns up to
 * three logo candidates, each with its bytes as a data URL (so the page can read the pixels to judge the
 * logo's color and ground, which a cross-origin image would block), plus the page's theme-color.
 * Where it looks, best first: logo images near the top, a logo drawn inline as SVG, the site's
 * structured data, its link-preview image, then an icon (its own, else Google's favicon service).
 * An inline SVG has no address of its own, so ?svg=<domain> serves it back from here, stripped of
 * anything that runs. Nothing is stored beyond the edge cache (an hour per site). Answers {} for anything
 * it can't read; the page then falls back to the name. Only motive11.com's own pages get an answer.
 */

import { fromThisSite } from "../_shared/same-site";

const json = (body: object) =>
  new Response(JSON.stringify(body), {
    headers: { "Content-Type": "application/json", "Cache-Control": "public, max-age=3600" },
  });

// Hosts a visitor could type to make this Function fetch something that isn't a public website.
const NOT_PUBLIC = /^(localhost|.*\.(local|internal|localhost|lan|home|test)|\d+\.\d+\.\d+\.\d+|.*:.*)$/;
const MAX_IMAGE = 250_000;
// Some site builders and firewalls turn away anything that doesn't look like a browser.
const UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36";

function hostOf(raw: string): string | null {
  try {
    const host = new URL(/^https?:\/\//i.test(raw) ? raw : `https://${raw}`).hostname.toLowerCase();
    return /^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(host) && !NOT_PUBLIC.test(host) ? host : null;
  } catch {
    return null;
  }
}

function firstSrc(srcset: string | null) {
  return srcset?.split(",")[0]?.trim().split(/\s+/)[0] || null;
}

async function asDataUrl(url: string): Promise<string | null> {
  try {
    const r = await fetch(url, { headers: { "User-Agent": UA }, signal: AbortSignal.timeout(4000), cf: { cacheTtl: 86400 } } as RequestInit);
    const type = (r.headers.get("Content-Type") || "").split(";")[0].trim();
    if (!r.ok || !type.startsWith("image/") || type === "image/x-icon" || type === "image/vnd.microsoft.icon") return null;
    const buf = await r.arrayBuffer();
    if (buf.byteLength < 100 || buf.byteLength > MAX_IMAGE) return null;
    let bin = "";
    const bytes = new Uint8Array(buf);
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    return `data:${type};base64,${btoa(bin)}`;
  } catch {
    return null;
  }
}

// The business's name as its domain spells it ("gianteagle" for www.gianteagle.com), for matching
// against an image's name: a page's own logo usually carries it, and its clients' logos don't.
const word = (host: string) => host.replace(/^www\./, "").split(".")[0].replace(/[^a-z0-9]/g, "");
const squash = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

// Some logos are drawn in the page itself: the first <svg> whose own tag, or the tags just before it,
// name a logo or the business, or that sits right inside the link home.
function inlineSvg(html: string, host: string): string | null {
  const name = word(host);
  const home = /<a\b[^>]*href=["'](\/|\.\/|https?:\/\/[^/"']+\/?)["'][^>]*>\s*(<[^>]+>\s*){0,2}$/i;
  for (const m of html.matchAll(/<svg\b[^>]*>[\s\S]*?<\/svg>/gi)) {
    const svg = m[0];
    const lead = html.slice(Math.max(0, m.index! - 400), m.index!);
    const tag = svg.slice(0, svg.indexOf(">") + 1);
    const named = /logo|brand/i.test(tag) || (name.length > 2 && squash(tag).includes(name));
    const wrapped = /<(a|div|span|h1)\b[^>]*(logo|brand)[^>]*>\s*(<[^>]+>\s*){0,2}$/i.test(lead) || home.test(lead);
    if (!named && !wrapped) continue;
    if (svg.length < 200 || svg.length > 60_000) continue;
    const clean = svg
      .replace(/<script[\s\S]*?<\/script>/gi, "")
      .replace(/<foreignObject[\s\S]*?<\/foreignObject>/gi, "")
      .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
      .replace(/(href\s*=\s*["'])\s*javascript:[^"']*/gi, "$1#");
    // Colors set by the site's CSS variables mean nothing in an image on its own: fill them in from the
    // page where it defines them, and skip a logo that still can't be colored (it would draw black).
    const colored = clean.replace(/var\(\s*(--[\w-]+)\s*(?:,\s*([^)]+))?\)/g, (_m: string, v: string, fb?: string) => {
      const at = html.indexOf(`${v}:`);
      const def = at >= 0 ? html.slice(at + v.length + 1, at + v.length + 80).match(/^\s*([^;}"']+)/) : null;
      return def ? def[1].trim() : fb?.trim() ?? "var(";
    });
    if (colored.includes("var(")) continue;
    return /xmlns=/.test(tag) ? colored : colored.replace(/<svg\b/i, '<svg xmlns="http://www.w3.org/2000/svg"');
  }
  return null;
}

async function homepage(host: string): Promise<{ html: string; base: string } | null> {
  try {
    const res = await fetch(`https://${host}/`, {
      headers: { "User-Agent": UA, Accept: "text/html" },
      redirect: "follow",
      signal: AbortSignal.timeout(5000),
      cf: { cacheTtl: 86400 },
    } as RequestInit);
    if (!res.ok || !(res.headers.get("Content-Type") || "").includes("text/html")) return null;
    const html = await res.text();
    return { html: html.slice(0, 2_000_000), base: res.url };
  } catch {
    return null;
  }
}

export const onRequestGet: PagesFunction = async ({ request, waitUntil }) => {
  // Public and unauthenticated, and every call fetches someone else's site: only this site's own
  // configurator gets an answer, and a site already looked up is served from the edge cache.
  if (!fromThisSite(request)) return new Response("", { status: 403 });
  const params = new URL(request.url).searchParams;
  const svgHost = hostOf(params.get("svg")?.trim() ?? "");
  if (svgHost) {
    const page = await homepage(svgHost);
    const svg = page && inlineSvg(page.html, svgHost);
    if (!svg) return new Response("", { status: 404 });
    return new Response(svg, {
      headers: {
        "Content-Type": "image/svg+xml",
        "Cache-Control": "public, max-age=86400",
        // It's someone else's markup on this domain: opened directly, nothing in it may run.
        "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'; img-src data:; sandbox",
        "X-Content-Type-Options": "nosniff",
      },
    });
  }
  const host = hostOf(params.get("site")?.trim() ?? "");
  if (!host) return json({});
  const cacheKey = new Request(`${new URL(request.url).origin}/api/site-look?site=${host}`);
  const cached = await caches.default.match(cacheKey);
  if (cached) return cached;

  const page = await homepage(host);
  const base = page?.base ?? `https://${host}/`;

  const scores = new Map<string, number>();
  const order = new Map<string, number>();
  let firstLogo = true;
  const brand = word(host);
  const ownNamed = new Set<string>();
  const add = (src: string | null, n: number) => {
    if (!src || src.startsWith("data:")) return;
    try {
      const u = new URL(src, base);
      if (u.protocol !== "https:") return;
      if (!order.has(u.href)) order.set(u.href, order.size);
      scores.set(u.href, (scores.get(u.href) ?? 0) + n);
    } catch {}
  };
  // HTMLRewriter hands attributes over still entity-encoded ("&amp;" in a query string).
  const srcOf = (el: Element) => (el.getAttribute("src") || el.getAttribute("data-src") || firstSrc(el.getAttribute("srcset")))?.replace(/&amp;/g, "&") ?? null;
  let icon: string | null = null;
  let preview: string | null = null;
  let color: string | null = null;
  let ld = "";

  await new HTMLRewriter()
    .on("img", {
      element(el) {
        const src = srcOf(el);
        const named = [el.getAttribute("class"), el.getAttribute("id"), el.getAttribute("alt")].join(" ");
        const file = (src ?? "").split("?")[0].split("/").pop() ?? "";
        if (brand.length > 2 && squash(file).includes(brand)) { add(src, 3); if (src) ownNamed.add(new URL(src, base).href); }
        // A page's own logo comes first; logos further down are its clients, partners, and awards.
        if (/logo/i.test(named) || /logo/i.test(file)) {
          add(src, /logo/i.test(named) ? 3 : 2);
          if (firstLogo) { add(src, 2); firstLogo = false; }
        } else if (/brand/i.test(named)) add(src, 1);
        if (/icon|plus|minus|arrow|chevron|caret|close|menu|search|social|facebook|instagram|twitter|linkedin|youtube|tiktok|badge|award|partner|client|review|star|doodle/i.test(file)
          || /success|client|partner|testimonial|case-stud|award/i.test(src ?? "")) add(src, -5);
      },
    })
    .on("header img, nav img", { element(el) { add(srcOf(el), 1); } })
    .on('a[href="/"] img, a[href="./"] img', { element(el) { add(srcOf(el), 2); } })
    .on('script[type="application/ld+json"]', { text(t) { if (ld.length < 50_000) ld += t.text; } })
    .on('link[rel~="apple-touch-icon"]', { element(el) { icon ??= el.getAttribute("href"); } })
    .on('meta[name="theme-color"]', { element(el) { color ??= el.getAttribute("content"); } })
    .on('meta[property="og:image"]', { element(el) { preview ??= el.getAttribute("content")?.replace(/&amp;/g, "&") ?? null; } })
    .transform(new Response(page?.html ?? ""))
    .arrayBuffer();

  for (const m of ld.matchAll(/"logo"\s*:\s*(?:\{[^}]*?"url"\s*:\s*)?"([^"]+)"/g)) add(m[1], 4);

  // One point alone is an image that merely sits in a header (a hero, a badge), not a logo.
  const ranked = [...scores].filter(([, n]) => n >= 2)
    .sort((a, b) => b[1] - a[1] || (order.get(a[0]) ?? 0) - (order.get(b[0]) ?? 0)).slice(0, 4).map(([u]) => u);
  const logos: { url: string; data: string }[] = [];
  for (const url of ranked) {
    const data = await asDataUrl(url);
    if (data) logos.push({ url, data });
    if (logos.length === 3) break;
  }
  const drawn = page && inlineSvg(page.html, host);
  if (drawn) {
    const bytes = new TextEncoder().encode(drawn);
    let bin = "";
    for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
    const own = { url: `${new URL(request.url).origin}/api/site-look?svg=${host}`, data: `data:image/svg+xml;base64,${btoa(bin)}` };
    // Ahead of the images unless the top one carries the business's own name; a top image that only
    // says "logo" is as often a strip of its customers' logos.
    if (logos.length && ownNamed.has(logos[0].url)) logos.splice(1, 0, own); else logos.unshift(own);
  }
  // The link-preview image comes last: on a site that draws everything in the browser it is often the
  // only logo in the HTML, and the page throws it out if it turns out to be a photo.
  if (preview && logos.length < 3) {
    try {
      const url = new URL(preview, base).href;
      const data = url.startsWith("https:") && !ranked.includes(url) ? await asDataUrl(url) : null;
      if (data) logos.push({ url, data });
    } catch {}
  }
  // Last resort for the icon: Google's favicon service, which answers 404 (so nothing) for a domain it
  // has no icon for, rather than a generic globe.
  let mark: { url: string; data: string } | null = null;
  for (const raw of [icon, `https://www.google.com/s2/favicons?domain=${host}&sz=128`]) {
    if (!raw || mark) continue;
    try {
      const url = new URL(raw, base).href;
      const data = url.startsWith("https:") ? await asDataUrl(url) : null;
      if (data) mark = { url, data };
    } catch {}
  }
  const res = json({ host, logos, mark, color: color && /^#[0-9a-fA-F]{6}$/.test(color) ? color : null });
  waitUntil(caches.default.put(cacheKey, res.clone()));
  return res;
};
