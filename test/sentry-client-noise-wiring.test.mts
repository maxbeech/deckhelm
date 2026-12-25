/**
 * No vitest here, so the shared browser-noise rules (lib/sentry-client-noise.ts,
 * generated from ProductFactory/_services, where the full contract lives) are
 * checked for the cases this product raised, and that the browser init uses them.
 */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { isClientNoiseEvent } from "../lib/sentry-client-noise.ts";

const crawler = "Mozilla/5.0 (compatible; SEBot-WA; +https://bot.example.com/)";
const person = "Mozilla/5.0 (Macintosh) AppleWebKit/537.36 Chrome/140.0.0.0 Safari/537.36";
for (const value of [
  "Cannot read properties of null (reading 'removeChild')",
  "React expected a <body> element (document.body) to exist in the Document but one was not found.",
]) {
  const event = { exception: { values: [{ type: "Error", value }] } };
  assert.equal(isClientNoiseEvent(event, { translated: false, userAgent: crawler }), true, `crawler: ${value}`);
  assert.equal(isClientNoiseEvent(event, { translated: false, userAgent: person }), false, `person: ${value}`);
}

assert.match(
  readFileSync(new URL("../instrumentation-client.ts", import.meta.url), "utf8"),
  /beforeSend: dropClientNoise\(shared\.beforeSend\)/,
  "the browser init must drop client noise",
);
console.log("sentry-client-noise-wiring: ok");
