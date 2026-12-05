"use client";

import type { DeckInputs } from "@/lib/deck";
import { track } from "@/lib/openhelm-analytics";
import { PERMIT_PLAN_PRICE } from "@/lib/site";
import CheckoutButton from "./CheckoutButton";
import { buttonClass } from "./ui";

export function DeckResultActions({ deck, valid }: { deck: DeckInputs; valid: boolean }) {
  function printSummary() {
    track("framing_plan_printed");
    window.print();
  }

  return (
    <div role="group" aria-label="Save this result" className="mt-3 space-y-2 border-b border-line pb-4 print:hidden">
      <div className="flex flex-wrap items-start gap-2.5">
        <button type="button" onClick={printSummary} className={buttonClass("secondary", "w-full sm:w-auto")}>
          Print free summary
        </button>
        {valid && (
          <div className="w-full sm:w-auto">
            <CheckoutButton deck={deck} label={`Get permit PDF (${PERMIT_PLAN_PRICE})`} />
          </div>
        )}
      </div>
      <p className="text-xs leading-relaxed text-ink-soft">
        {valid
          ? "The permit PDF adds an elevation drawing, schedules and a code appendix for this design."
          : "The permit PDF is unavailable for this result. See the design limits below."}
      </p>
    </div>
  );
}
