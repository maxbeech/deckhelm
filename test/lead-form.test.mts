// Regression guard for components/LeadForm.tsx onSubmit.
//
// Bug: after `await fetch(...)` and `await res.json()`, the handler read
// `e.currentTarget.reset()`. React clears the synthetic event's currentTarget
// once dispatch returns, so after an await it is null. The TypeError was caught
// by the network-error branch, so a lead the server had accepted (200 {ok:true})
// showed "Could not reach the server. Please try again." and the success state
// never rendered. Users were invited to resubmit, which duplicates leads.
//
// Fix: capture the form element before the first await and reset that.
//
// There is no DOM test harness in this repo, so this check reads the handler
// source and asserts that no `e.currentTarget` appears after the first await.
// Run: npm test
import { readFileSync } from "node:fs";
import { EMAIL_PATTERN } from "../lib/lead.ts";

let pass = 0, fail = 0;
function check(name: string, cond: boolean, detail = "") {
  if (cond) { pass++; console.log(`  ok   ${name}`); }
  else { fail++; console.error(`  FAIL ${name} ${detail}`); }
}

const src = readFileSync(new URL("../components/LeadForm.tsx", import.meta.url), "utf8");

// Slice out the onSubmit function body (from its signature to the next
// top-level `  }` that closes it). The handler is short, so this is reliable here.
const start = src.indexOf("async function onSubmit(");
check("LeadForm defines onSubmit", start !== -1, "expected `async function onSubmit(` in components/LeadForm.tsx");
const bodyEnd = src.indexOf("\n  }\n", start);
const body = start === -1 ? "" : src.slice(start, bodyEnd === -1 ? src.length : bodyEnd);

const firstAwait = body.indexOf("await ");
check("onSubmit awaits the network call", firstAwait !== -1, `body:\n${body}`);
const afterAwait = firstAwait === -1 ? "" : body.slice(firstAwait);

check(
  "onSubmit does not read e.currentTarget after an await (it is null by then in React)",
  !/e\.currentTarget/.test(afterAwait),
  `\n  inputs: LeadForm.tsx onSubmit\n  expected: no e.currentTarget after first await\n  found after await:\n${afterAwait.split("\n").filter((l) => /e\.currentTarget/.test(l)).join("\n")}`,
);
check(
  "onSubmit captures the form before awaiting and resets that reference",
  /const\s+form\s*=\s*e\.currentTarget/.test(body) && /form\.reset\(\)/.test(afterAwait),
  `\n  expected: const form = e.currentTarget (before await) and form.reset() after success`,
);

// DECKHELM_WEB-4: a visitor's typo was filed as a Sentry issue.
check(
  "only our own failures (5xx) are sent to Sentry, not validation refusals",
  /if \(res\.status >= 500\) \{\s*Sentry\.captureMessage/.test(body),
  `\n  expected: captureMessage guarded by res.status >= 500, body:\n${body}`,
);
const emailShape = new RegExp(`^(?:${EMAIL_PATTERN})$`, "v");
check("the email input pattern refuses a@b before it is sent", !emailShape.test("a@b") && emailShape.test("a@b.co"));
check("the email input uses that pattern", /type="email" pattern=\{EMAIL_PATTERN\}/.test(src));

console.log(`\nlead-form: ${pass} passed, ${fail} failed`);
if (fail) process.exit(1);
