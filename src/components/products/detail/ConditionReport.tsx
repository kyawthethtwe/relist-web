"use client";

import { cn } from "@/lib/utils";
import { PRODUCT_CONDITIONS, conditionLabel } from "@/lib/product-search-state";
import { ProductCondition } from "@/types/IProduct";
import ListingSection from "./ListingSection";

/**
 * The design draws a five-rung ladder from "For parts" up to "Unworn".
 * `PRODUCT_CONDITIONS` is ordered best-first, so it is reversed here to run
 * worst → best the way the meter reads. The top rung is the enum's `new`.
 */
const LADDER = [...PRODUCT_CONDITIONS].reverse();

const RUNG_LABELS: Record<ProductCondition, string> = {
  [ProductCondition.POOR]: "For parts",
  [ProductCondition.FAIR]: "Fair",
  [ProductCondition.GOOD]: "Good",
  [ProductCondition.LIKE_NEW]: "Like new",
  [ProductCondition.NEW]: "Unworn",
};

const ConditionReport = ({ condition }: { condition?: ProductCondition | null }) => (
  <ListingSection title="Condition report">
    <div className="flex flex-col gap-[22px] rounded-[16px] border border-line bg-white px-7 py-[26px]">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <div className="flex flex-none flex-col gap-1.5">
          <span className="text-[26px] font-black leading-none tracking-[-0.035em]">
            {conditionLabel(condition) ?? "Unrated"}
          </span>
          <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-ink-meta">
            Seller graded
          </span>
        </div>

        <div className="flex flex-1 gap-[5px]">
          {LADDER.map((rung) => {
            const isActive = rung.value === condition;
            return (
              <div className="flex flex-1 flex-col gap-[7px]" key={rung.value}>
                <div className={cn("h-1.5 rounded-full", isActive ? "bg-lime" : "bg-line-track")} />
                <span
                  className={cn(
                    "text-[11px]",
                    isActive ? "font-bold text-ink" : "text-paper-faint"
                  )}
                >
                  {RUNG_LABELS[rung.value]}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  </ListingSection>
);

export default ConditionReport;
