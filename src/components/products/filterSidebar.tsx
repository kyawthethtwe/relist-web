"use client";

import { CURRENCY_SYMBOL } from "@/lib/money";
import { PRODUCT_CONDITIONS, ProductSearchState } from "@/lib/product-search-state";
import { cn } from "@/lib/utils";
import { useGetCategories } from "@/services/queries/categoryQueries";
import type { ProductCondition } from "@/types/IProduct";
import { Check, SlidersHorizontal, X } from "lucide-react";
import { useState } from "react";

const DEFAULT_MIN_PRICE = 0;
const DEFAULT_MAX_PRICE = 1000;

export interface AppliedFilters {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  condition?: ProductCondition;
}

interface FilterSidebarProps {
  state: ProductSearchState;
  onApplyFilters: (filters: Partial<AppliedFilters>) => void;
  isOpen?: boolean;
  onClose?: () => void;
  className?: string;
}

const toSlug = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

const MonoLabel = ({ children }: { children: React.ReactNode }) => (
  <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-faint">{children}</div>
);

const FilterSidebar: React.FC<FilterSidebarProps> = ({
  state,
  onApplyFilters,
  isOpen = false,
  onClose,
  className,
}) => {
  const { data: categories } = useGetCategories();

  // `draft` holds the range only while the user is dragging; otherwise the
  // slider reads straight off the URL state, so no effect has to sync them.
  const [draft, setDraft] = useState<[number, number] | null>(null);
  const committed: [number, number] = [
    state.minPrice ?? DEFAULT_MIN_PRICE,
    state.maxPrice ?? DEFAULT_MAX_PRICE,
  ];
  const [minValue, maxValue] = draft ?? committed;

  const activeCount =
    (state.category ? 1 : 0) +
    (state.minPrice !== undefined || state.maxPrice !== undefined ? 1 : 0) +
    (state.condition ? 1 : 0);

  const commitPrice = ([min, max]: [number, number]) => {
    setDraft(null);
    onApplyFilters({
      minPrice: min === DEFAULT_MIN_PRICE ? undefined : min,
      maxPrice: max === DEFAULT_MAX_PRICE ? undefined : max,
    });
  };

  const pct = (v: number) =>
    ((v - DEFAULT_MIN_PRICE) / (DEFAULT_MAX_PRICE - DEFAULT_MIN_PRICE)) * 100;

  return (
    <>
      {isOpen && (
        <div className="fixed inset-0 z-30 bg-ink/40 lg:hidden" onClick={onClose} aria-hidden />
      )}
      <aside
        className={cn(
          "overflow-hidden rounded-[16px] border border-line bg-white",
          "fixed inset-y-0 left-0 z-40 w-[292px] max-w-[85vw] overflow-y-auto rounded-none transition-transform lg:sticky lg:top-[148px] lg:z-auto lg:w-auto lg:translate-x-0 lg:rounded-[16px]",
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
          className
        )}
      >
        <div className="flex items-center justify-between border-b border-line-soft px-5 py-[18px]">
          <div className="flex items-center gap-[9px]">
            <SlidersHorizontal className="h-4 w-4 text-ink" strokeWidth={2} />
            <span className="text-[15.5px] font-extrabold tracking-[-0.02em]">Filters</span>
          </div>
          <div className="flex items-center gap-2">
            {activeCount > 0 && (
              <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-lime px-1.5 font-mono text-[10.5px] text-ink">
                {activeCount}
              </span>
            )}
            <button
              onClick={onClose}
              aria-label="Close filters"
              className="text-ink-faint transition-colors hover:text-ink lg:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Price */}
        <div className="flex flex-col gap-3.5 border-b border-line-soft p-5">
          <MonoLabel>Price</MonoLabel>
          <div className="flex items-center gap-2">
            <label className="flex h-9 flex-1 items-center gap-1 rounded-[9px] border border-line px-2.5 focus-within:border-ink">
              <span className="text-[13px] text-ink-faint">{CURRENCY_SYMBOL}</span>
              <input
                type="number"
                min={DEFAULT_MIN_PRICE}
                value={minValue}
                aria-label="Minimum price"
                onChange={(e) => setDraft([Number(e.target.value || 0), maxValue])}
                onBlur={() => commitPrice([minValue, maxValue])}
                onKeyDown={(e) => e.key === "Enter" && commitPrice([minValue, maxValue])}
                className="w-full min-w-0 bg-transparent text-sm font-semibold text-ink outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
              />
            </label>
            <span className="h-px w-2 flex-none bg-line-hover" />
            <label
              className={cn(
                "flex h-9 flex-1 items-center gap-1 rounded-[9px] px-2.5 focus-within:border-ink",
                state.maxPrice !== undefined ? "border-[1.5px] border-ink" : "border border-line"
              )}
            >
              <span className="text-[13px] text-ink-faint">{CURRENCY_SYMBOL}</span>
              <input
                type="number"
                min={DEFAULT_MIN_PRICE}
                value={maxValue}
                aria-label="Maximum price"
                onChange={(e) => setDraft([minValue, Number(e.target.value || 0)])}
                onBlur={() => commitPrice([minValue, maxValue])}
                onKeyDown={(e) => e.key === "Enter" && commitPrice([minValue, maxValue])}
                className="w-full min-w-0 bg-transparent text-sm font-semibold text-ink outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none"
              />
            </label>
          </div>

          {/* Two natively-styled range inputs stacked into one dual slider. */}
          <div className="relative flex h-4 items-center">
            <div className="absolute inset-x-0 h-1 rounded-full bg-line-track" />
            <div
              className="absolute h-1 rounded-full bg-lime"
              style={{ left: `${pct(minValue)}%`, right: `${100 - pct(maxValue)}%` }}
            />
            {(["min", "max"] as const).map((which) => (
              <input
                key={which}
                type="range"
                min={DEFAULT_MIN_PRICE}
                max={DEFAULT_MAX_PRICE}
                step={10}
                aria-label={which === "min" ? "Minimum price" : "Maximum price"}
                value={which === "min" ? minValue : maxValue}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  setDraft(
                    which === "min"
                      ? [Math.min(v, maxValue), maxValue]
                      : [minValue, Math.max(v, minValue)]
                  );
                }}
                onMouseUp={() => commitPrice([minValue, maxValue])}
                onTouchEnd={() => commitPrice([minValue, maxValue])}
                onKeyUp={() => commitPrice([minValue, maxValue])}
                className="pointer-events-none absolute inset-x-0 h-4 w-full appearance-none bg-transparent [&::-moz-range-thumb]:pointer-events-auto [&::-moz-range-thumb]:h-3.5 [&::-moz-range-thumb]:w-3.5 [&::-moz-range-thumb]:rounded-full [&::-moz-range-thumb]:border-[2.5px] [&::-moz-range-thumb]:border-ink [&::-moz-range-thumb]:bg-white [&::-webkit-slider-thumb]:pointer-events-auto [&::-webkit-slider-thumb]:h-3.5 [&::-webkit-slider-thumb]:w-3.5 [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:border-[2.5px] [&::-webkit-slider-thumb]:border-ink [&::-webkit-slider-thumb]:bg-white"
              />
            ))}
          </div>
        </div>

        {/* Category */}
        <div className="flex flex-col gap-[13px] border-b border-line-soft p-5">
          <MonoLabel>Category</MonoLabel>
          {(categories ?? []).map((category) => {
            const slug = category.slug || toSlug(category.name);
            const checked = state.category === slug;
            return (
              <label key={category.id} className="flex cursor-pointer items-center gap-2.5">
                <input
                  type="checkbox"
                  className="sr-only"
                  checked={checked}
                  onChange={() => onApplyFilters({ category: checked ? undefined : slug })}
                />
                <span
                  className={cn(
                    "flex h-[17px] w-[17px] flex-none items-center justify-center rounded-[5px]",
                    checked ? "bg-ink" : "border-[1.5px] border-line-control"
                  )}
                >
                  {checked && <Check className="h-[11px] w-[11px] text-lime" strokeWidth={3.4} />}
                </span>
                <span
                  className={cn(
                    "flex-1 text-sm",
                    checked ? "font-semibold text-ink" : "text-ink-soft"
                  )}
                >
                  {category.name}
                </span>
              </label>
            );
          })}
        </div>

        {/* Condition */}
        <div className="flex flex-col gap-3 p-5">
          <MonoLabel>Condition</MonoLabel>
          <div className="flex flex-wrap gap-[7px]">
            {PRODUCT_CONDITIONS.map((c) => {
              const active = state.condition === c.value;
              return (
                <button
                  key={c.value}
                  type="button"
                  onClick={() => onApplyFilters({ condition: active ? undefined : c.value })}
                  className={cn(
                    "rounded-full px-3 py-[7px] text-[13px] transition-colors",
                    active
                      ? "bg-ink font-semibold text-paper"
                      : "border border-line font-medium text-ink-soft hover:border-ink"
                  )}
                >
                  {c.label}
                </button>
              );
            })}
          </div>
        </div>
      </aside>
    </>
  );
};

export default FilterSidebar;
