/**
 * Security-scanner probes against Next.js, and the one place that recognises
 * them. Crawlers and scanners POST to any URL with `Accept: text/x-component`,
 * a made-up `Next-Action` id (for example `cachefn`) and the
 * `X-Middleware-Subrequest` header from the CVE-2025-29927 exploit. The app
 * already refuses them; Next then logs "Invariant: Expected RSC response, got
 * text/plain" for the refusal. That is the scanner's noise, not our bug: the
 * proxy answers the exploit header with a 400, and lib/sentry-probe-noise.ts keeps
 * Next's refusals out of Sentry without hiding any other error on such a request.
 */

/** The proxy's answer to the exploit header: a plain 400, before any auth or page work. */
export function rejectExploitProbe(request: { headers: Headers }): Response | null {
  return request.headers.has("x-middleware-subrequest")
    ? new Response("Bad request", { status: 400, headers: { "Content-Type": "text/plain; charset=utf-8" } })
    : null;
}
