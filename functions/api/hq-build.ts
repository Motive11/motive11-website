/**
 * POST /api/hq-build: saves a /build-your-hq configuration, and returns a short code the page hands the
 * booking widget as its tag, so the booking lead in Work HQ reads "[HQ build <code>]" and the build
 * itself is one lookup away in the shared AIOS D1 (hq_builds). The page saves as soon as a visitor gives
 * their business name (with their first name and website, when given), then sends the code back with "ready" when they move to book, which updates
 * that same row (only within two days of its making, so an old code can't be rewritten).
 * Totals are recomputed here from src/lib/hq-menu.ts, never trusted from the browser. Only this site's own
 * pages may save, and one visitor (by a daily hash of their IP) gets at most 20 new builds an hour. The visitor's
 * ledger ID (the m11v cookie /api/v sets) is kept so the build joins their journey, except where the
 * ledger may not track (Europe, Quebec, unknown), where it is left out.
 *
 * Needs the DB binding (production only; the hq_builds table is in AIOS state/schema.sql and is
 * created in D1 at launch). With no binding it still answers with a code, so the page works locally.
 */
import { mayTrack } from "../_shared/no-track";
import { fromThisSite } from "../_shared/same-site";
import { BASE, GROUPS, AFTER, PACE } from "../../src/lib/hq-menu";

interface Env {
  DB?: D1Database;
}

// The per-visitor cap is what stops one script from filling the table; the overall cap is only the
// backstop, high enough that a burst from one source can't lock out everyone else's saves.
const HOURLY_CAP = 1000;
const VISITOR_HOURLY_CAP = 20;
const OPTIONS = new Map(GROUPS.flatMap((g) => g.options.map((o) => [o.id, { ...o, group: g.id, one: !!g.one }] as const)));

const json = (body: object, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

function domainOf(raw: unknown): string | null {
  const s = String(raw ?? "").trim();
  if (!s || s.length > 300) return null;
  try {
    const host = new URL(/^https?:\/\//i.test(s) ? s : `https://${s}`).hostname.toLowerCase().replace(/^www\./, "");
    return /^[a-z0-9-]+(\.[a-z0-9-]+)*\.[a-z]{2,}$/.test(host) ? host : null;
  } catch {
    return null;
  }
}

// The day is in the hash so a stored key can't follow a visitor past today; the IP itself is never kept.
async function ipKeyOf(request: Request): Promise<string> {
  const ip = request.headers.get("CF-Connecting-IP") ?? "unknown";
  const day = new Date().toISOString().slice(0, 10);
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`hq-build:${day}:${ip}`));
  return [...new Uint8Array(digest).slice(0, 8)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  if (!fromThisSite(request)) return json({ error: "forbidden" }, 403);
  if (Number(request.headers.get("Content-Length") || 0) > 4096) return json({ error: "too big" }, 413);
  let body: { code?: string; business?: string; first?: string; website?: string; picks?: Record<string, number>; after?: string; ready?: boolean };
  try {
    body = await request.json();
  } catch {
    return json({ error: "bad request" }, 400);
  }

  const picks: Record<string, number> = {};
  const oneGroups = new Set<string>();
  let build = BASE.price, running = BASE.monthly, days = BASE.days;
  for (const [id, raw] of Object.entries(body.picks ?? {})) {
    const o = OPTIONS.get(id);
    const n = Math.floor(Number(raw));
    if (!o || !Number.isFinite(n) || n < 1) continue;
    if (n > (o.max ?? 1)) return json({ error: "bad picks" }, 400);
    if (o.one) {
      if (oneGroups.has(o.group)) return json({ error: "bad picks" }, 400);
      oneGroups.add(o.group);
    }
    picks[id] = n;
    build += o.price * n;
    running += o.monthly ?? 0;
    days += o.days * n;
  }
  const after = AFTER.find((a) => a.id === body.after) ?? AFTER[0];
  const weeks = `${Math.max(2, Math.ceil(days / PACE.daysPerWeek))}-${Math.ceil((days * PACE.slack) / PACE.daysPerWeek)}`;
  const business = String(body.business ?? "").replace(/\s+/g, " ").trim().slice(0, 80) || null;
  const first = String(body.first ?? "").replace(/\s+/g, " ").trim().slice(0, 30) || null;
  const given = typeof body.code === "string" && /^[0-9a-f]{8}$/.test(body.code) ? body.code : null;
  const ready = body.ready === true;

  if (env.DB && given) {
    const done = await env.DB.prepare(
      `UPDATE hq_builds SET business = COALESCE(?, business), first_name = COALESCE(?, first_name), domain = COALESCE(?, domain), picks = ?, after = ?, build = ?,
         running = ?, me = ?, weeks = ?, ready_at = CASE WHEN ? THEN datetime('now') ELSE ready_at END
       WHERE id = ? AND created_at > datetime('now', '-2 days')`,
    ).bind(business, first, domainOf(body.website), JSON.stringify(picks), after.id, build, running, after.monthly, weeks, ready ? 1 : 0, given).run();
    if (done.meta.changes) return json({ code: given, build, running, me: after.monthly, weeks });
  }

  const code = crypto.randomUUID().replace(/-/g, "").slice(0, 8);
  if (env.DB) {
    const ipKey = await ipKeyOf(request);
    const busy = await env.DB.prepare(
      "SELECT COUNT(*) AS n, SUM(ip_key = ?) AS mine FROM hq_builds WHERE created_at > datetime('now', '-1 hour')",
    ).bind(ipKey).first<{ n: number; mine: number | null }>();
    if ((busy?.n ?? 0) >= HOURLY_CAP || (busy?.mine ?? 0) >= VISITOR_HOURLY_CAP) return json({ error: "busy" }, 429);
    const visitor = mayTrack(request) === true
      ? ((request.headers.get("Cookie") || "").match(/(?:^|;\s*)m11v=([0-9a-f-]{36})(?:;|$)/)?.[1] ?? null)
      : null;
    await env.DB.prepare(
      `INSERT INTO hq_builds (id, visitor_id, business, first_name, domain, picks, after, build, running, me, weeks, ready_at, ip_key)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, CASE WHEN ? THEN datetime('now') END, ?)`,
    ).bind(code, visitor, business, first, domainOf(body.website), JSON.stringify(picks), after.id, build, running, after.monthly, weeks, ready ? 1 : 0, ipKey).run();
  }
  return json({ code, build, running, me: after.monthly, weeks });
};
