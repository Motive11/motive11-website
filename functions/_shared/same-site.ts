/**
 * Whether a request came from a page on this site, for the public endpoints only motive11.com's own
 * pages call (/api/site-look, /api/hq-build). Browsers send Sec-Fetch-Site; older Safari doesn't, so
 * the Referer's host stands in. A script can forge both, so this stops casual reuse (another site, a
 * pasted URL), not a determined caller; the per-visitor caps are the backstop for that.
 */
export function fromThisSite(request: Request): boolean {
  const fetchSite = request.headers.get("Sec-Fetch-Site");
  if (fetchSite) return fetchSite === "same-origin";
  const referer = request.headers.get("Referer");
  if (!referer) return false;
  try {
    return new URL(referer).host === new URL(request.url).host;
  } catch {
    return false;
  }
}
