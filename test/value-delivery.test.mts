import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { DeckResultActions } from "../components/DeckResultActions.tsx";
import { computeDeck, DEFAULT_DECK } from "../lib/deck.ts";
import { CALCULATOR_VALUE_EVENT, createResultReporter } from "../lib/calculator-value.ts";
import { PERMIT_PLAN_PRICE } from "../lib/site.ts";

test("valid results distinguish the free summary from the priced permit PDF", () => {
  const deck = { ...DEFAULT_DECK, width: 18 };
  const result = computeDeck(deck);
  assert.equal(result.valid, true);
  const html = renderToStaticMarkup(createElement(DeckResultActions, { deck, valid: result.valid }));
  assert.ok(html.includes("Print free summary"));
  assert.ok(html.includes(`Get permit PDF (${PERMIT_PLAN_PRICE})`));
  assert.ok(html.includes("elevation drawing, schedules and a code appendix"));
});

test("an out-of-table result can be printed and explains why the permit PDF is unavailable", () => {
  const deck = { ...DEFAULT_DECK, projection: 30 };
  const result = computeDeck(deck);
  assert.equal(result.valid, false);
  const html = renderToStaticMarkup(createElement(DeckResultActions, { deck, valid: result.valid }));
  assert.ok(html.includes("Print free summary"));
  assert.ok(html.includes("The permit PDF is unavailable for this result"));
  assert.ok(!html.includes("Get permit PDF"));
});

test("a valid seeded example does not establish visitor value", () => {
  const events: unknown[] = [];
  const report = createResultReporter(p => events.push(p));
  assert.equal(report(false, computeDeck(DEFAULT_DECK)), false);
  assert.deepEqual(events, []);
});
test("an invalid custom design waits for a valid calculation and then counts once", () => {
  const events: unknown[] = [];
  const report = createResultReporter(p => events.push(p));
  assert.equal(report(true, computeDeck({ ...DEFAULT_DECK, projection: 30 })), false);
  const result = computeDeck({ ...DEFAULT_DECK, width: 18 });
  assert.equal(result.valid, true);
  assert.equal(report(true, result), true);
  assert.deepEqual(events, [{ joist_size: result.joistSize, valid: true }]);
  assert.equal(report(true, computeDeck({ ...DEFAULT_DECK, width: 20 })), false);
  assert.equal(events.length, 1);
});
test("the UI reports on result changes, including changes that keep the same joist size", () => {
  const source = readFileSync(new URL("../components/DeckCalculator.tsx", import.meta.url), "utf8");
  assert.ok(source.includes("reportResult(hasUserChange, r)"));
  assert.ok(source.includes("}, [r, cost, reportResult, hasUserChange])"));
});

test("the new success event cannot mix with historical seeded-result diagnostics", () => {
  assert.equal(CALCULATOR_VALUE_EVENT, "calculator_completed");
  const source = readFileSync(new URL("../components/DeckCalculator.tsx", import.meta.url), "utf8");
  assert.ok(source.includes("track(CALCULATOR_VALUE_EVENT, params)"));
});
