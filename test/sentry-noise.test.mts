/* eslint-disable @typescript-eslint/no-explicit-any */
// Scanner refusals and injected-bridge rejections stay out of Sentry, and a probe
// header alone hides nothing. Run: npm test
import { rejectExploitProbe } from "../lib/scanner-probe.ts";
import { isInjectedBridgeNoise, isKnownNoise, withoutKnownNoise } from "../lib/sentry-noise.ts";
import { isProbeNoise } from "../lib/sentry-probe-noise.ts";
import { sharedSentryOptions } from "../lib/sentry-options.ts";

let fail = 0;
function check(name: string, cond: boolean) {
  if (cond) console.log(`  ok   ${name}`);
  else { fail++; console.error(`  FAIL ${name}`); }
}

const REAL_ID = "7f3a9c1e5b2d4f60a8c7e9d1b3a5f7c9e1d3b5a7f9";
const ev = (headers?: Record<string, string>, value?: string): any => ({ request: { headers }, exception: value ? { values: [{ type: "Error", value }] } : undefined });
const rsc = "Invariant: Expected RSC response, got text/plain. This is a bug in Next.js.";
const bridge = "Non-Error promise rejection captured with value: Object Not Found Matching Id:2, MethodName:update, ParamCount:4";

check("proxy answer is 400 for the exploit header only", rejectExploitProbe({ headers: new Headers({ "x-middleware-subrequest": "m" }) })?.status === 400 && rejectExploitProbe({ headers: new Headers({ accept: "text/html" }) }) === null);
const missing = "Failed to find Server Action. This request might be from an older or newer deployment.";
const unparsed = "Failed to parse body as FormData.";
const typeError = "Cannot read properties of undefined (reading 'id')";
const action = (value: string, headers: Record<string, string>, route = "render"): any => ({
  ...ev(headers, value),
  request: { method: "POST", headers },
  contexts: { nextjs: { route_type: route } },
});
const probeHeaderSets: Array<Record<string, string>> = [{ "x-middleware-subrequest": "middleware" }, { "next-action": "cachefn" }];
for (const headers of probeHeaderSets) {
  const named = Object.keys(headers)[0];
  check(`Next's refusals with ${named} dropped`, [rsc, missing, unparsed].every((m) => isProbeNoise(action(m, headers))));
  check(`a real TypeError with ${named} still reports`, !isProbeNoise(action(typeError, headers)) && (sharedSentryOptions().beforeSend as any)(action(typeError, headers), {}) !== null);
  check(`a route handler's own body error with ${named} still reports`, !isProbeNoise(action(unparsed, headers, "route")));
}
check("a real visitor's deploy skew still reports", !isProbeNoise(action(missing, { "next-action": REAL_ID })));
check("bridge rejection matched by shape", isInjectedBridgeNoise(ev(undefined, bridge)) && isInjectedBridgeNoise({ message: bridge } as any));
check("real rejections kept", !isInjectedBridgeNoise(ev(undefined, "Non-Error promise rejection captured with value: Object Not Found")) && !isInjectedBridgeNoise(ev(undefined, "TypeError: x is undefined")));
let ran = false;
check("wrapper drops noise before the hook runs", withoutKnownNoise((e: any) => { ran = true; return e; })(ev(undefined, bridge), {}) === null && !ran && isKnownNoise(ev(undefined, bridge)));
const real = ev({ "next-action": REAL_ID });
check("wrapper passes other events through", withoutKnownNoise((e: any) => e)(real, {}) === real);
check("sharedSentryOptions.beforeSend drops a refused probe", (sharedSentryOptions().beforeSend as any)(action(rsc, probeHeaderSets[0]!), {}) === null);
check("sharedSentryOptions.beforeSend still scrubs an ordinary event", !String(((sharedSentryOptions().beforeSend as any)({ message: "failed for jane@example.com" }, {}) as any).message).includes("jane@example.com"));

if (fail) { console.error(`${fail} failed`); process.exit(1); }
