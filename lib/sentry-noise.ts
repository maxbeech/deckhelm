import type { ErrorEvent, EventHint } from "@sentry/nextjs";

/**
 * Events that are not ours to fix, dropped before they are scrubbed or sent.
 * Kept narrow and by shape, so a real failure of the same kind still reports:
 *
 * - Scanner probes are not handled here: lib/sentry-probe-noise.ts does that,
 *   and never on a request header alone.
 * - "Object Not Found Matching Id:N, MethodName:update, ParamCount:4", a
 *   rejection thrown by a native bridge injected into some in-app browsers and
 *   WebViews. It has no frame of ours.
 */

const INJECTED_BRIDGE_REJECTION = /Object Not Found Matching Id:\d+, MethodName:\w+, ParamCount:\d+/;

type Candidate = {
  message?: unknown;
  exception?: { values?: Array<{ value?: unknown }> };
};

function messages(event: Candidate): string[] {
  const out: string[] = [];
  if (typeof event.message === "string") out.push(event.message);
  for (const ex of event.exception?.values ?? []) if (typeof ex.value === "string") out.push(ex.value);
  return out;
}

/** True for the injected native-bridge rejection described above. */
export function isInjectedBridgeNoise(event: Candidate): boolean {
  return messages(event).some((m) => INJECTED_BRIDGE_REJECTION.test(m));
}

export function isKnownNoise(event: Candidate): boolean {
  return isInjectedBridgeNoise(event);
}

/** Wrap a `beforeSend` so known noise is dropped before anything else runs on it. */
export function withoutKnownNoise<R>(
  beforeSend: (event: ErrorEvent, hint: EventHint) => R,
): (event: ErrorEvent, hint: EventHint) => R | null {
  return (event, hint) => (isKnownNoise(event) ? null : beforeSend(event, hint));
}
