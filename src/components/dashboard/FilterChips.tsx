"use client";

import { cn } from "@/lib/utils";

export interface FilterChip {
  value: string;
  label: string;
  count?: number;
}

/**
 * The design's pill row above the listings table. Reused by purchases and
 * sales so the three sections filter the same way.
 */
const FilterChips = ({
  chips,
  value,
  onChange,
}: {
  chips: FilterChip[];
  value: string;
  onChange: (next: string) => void;
}) => (
  <div className="flex flex-wrap gap-[7px]">
    {chips.map((chip) => {
      const isActive = chip.value === value;
      return (
        <button
          className={cn(
            "h-8 rounded-full px-3.5 text-[13px] transition-colors",
            isActive
              ? "bg-ink font-bold text-paper"
              : "border border-line font-semibold text-ink hover:border-ink"
          )}
          key={chip.value}
          onClick={() => onChange(chip.value)}
          type="button"
        >
          {chip.label}
          {typeof chip.count === "number" && (
            <span className={cn("ml-1.5", isActive ? "text-lime-dim" : "text-ink-faint")}>
              {chip.count}
            </span>
          )}
        </button>
      );
    })}
  </div>
);

export default FilterChips;
