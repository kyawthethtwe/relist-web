"use client";

import { CURRENCY_SYMBOL, formatAmount, formatPrice } from "@/lib/money";
import {
  PRODUCT_CONDITIONS,
  ProductSearchState,
  ProductStateUpdate,
  toProductFacetsQuery,
  toggleValue,
} from "@/lib/product-search-state";
import { cn, readNumberInput } from "@/lib/utils";
import { useGetCategories } from "@/services/queries/categoryQueries";
import { useGetProductFacets } from "@/services/queries/productQueries";
import type { ProductCondition, ProductFacets } from "@/types/IProduct";
import { Check, SlidersHorizontal, X } from "lucide-react";
import { startTransition, useState } from "react";

interface FilterSidebarProps {
  state: ProductSearchState;
  total: number;
  onApplyFilters: (update: ProductStateUpdate) => void;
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

const rangeLabel = ({ min, max }: ProductFacets["price"]["ranges"][number]) => {
  if (min === undefined) return `Up to ${formatPrice(max ?? 0)}`;
  if (max === undefined) return `${formatPrice(min)} and up`;
  return `${formatPrice(min)}–${formatPrice(max)}`;
};

const MonoLabel = ({ children }: { children: React.ReactNode }) => (
  <div className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-faint">{children}</div>
);

// Left out until the counts arrive, so the panel still works without them
const Count = ({ value }: { value?: number }) =>
  value !== undefined && <span className="font-mono text-[11px] text-ink-faint">{value}</span>;

interface PriceFieldProps {
  label: string;
  value: number | null;
  hint: string;
  active: boolean;
  onChange: (value: number | null) => void;
  onCommit: () => void;
}

const PriceField = ({ label, value, hint, active, onChange, onCommit }: PriceFieldProps) => (
  <label
    className={cn(
      "flex h-9 min-w-0 flex-1 items-center gap-1 rounded-[9px] px-2.5 focus-within:border-ink",
      active ? "border-[1.5px] border-ink" : "border border-line"
    )}
  >
    <span className="text-[13px] text-ink-faint">{CURRENCY_SYMBOL}</span>
    <input
      type="number"
      min={0}
      value={value ?? ""}
      placeholder={hint}
      aria-label={label}
      onChange={(e) => onChange(readNumberInput(e.target))}
      onBlur={onCommit}
      onKeyDown={(e) => e.key === "Enter" && onCommit()}
      className="w-full min-w-0 bg-transparent text-sm font-semibold text-ink outline-none [appearance:textfield] placeholder:font-normal placeholder:text-ink-faint [&::-webkit-inner-spin-button]:appearance-none"
    />
  </label>
);

const FilterSidebar: React.FC<FilterSidebarProps> = ({
  state,
  total,
  onApplyFilters,
  isOpen = false,
  onClose,
  className,
}) => {
  const { data: categories } = useGetCategories();
  const { data: facets } = useGetProductFacets(toProductFacetsQuery(state));

  // `draft` holds the typed prices only while an edit is pending; otherwise the
  // fields read straight off the URL state, so no effect has to sync them. An
  // empty field is null and means no limit.
  const [draft, setDraft] = useState<[number | null, number | null] | null>(null);
  const [minField, maxField] = draft ?? [state.minPrice ?? null, state.maxPrice ?? null];

  const hasPrice = state.minPrice !== undefined || state.maxPrice !== undefined;
  const activeCount = state.categories.length + state.conditions.length + (hasPrice ? 1 : 0);

  // Blur fires with nothing pending too, and every apply is a history entry. The
  // transition renders the cleared draft and the new URL together, or the field
  // would blink empty between them.
  const commitPrice = () => {
    if (!draft) return;
    startTransition(() => {
      setDraft(null);
      onApplyFilters({ minPrice: minField ?? undefined, maxPrice: maxField ?? undefined });
    });
  };

  const clearFilters = () => {
    setDraft(null);
    onApplyFilters({ categories: [], conditions: [], minPrice: undefined, maxPrice: undefined });
  };

  const categoryCount = (slug: string) =>
    facets && (facets.categories.find((c) => c.slug === slug)?.count ?? 0);
  const conditionCount = (value: ProductCondition) =>
    facets && (facets.conditions.find((c) => c.value === value)?.count ?? 0);

  return (
    <>
      {/* The drawer and its overlay sit above the sticky site header (z-50). */}
      {isOpen && (
        <div className="fixed inset-0 z-[60] bg-ink/40 lg:hidden" onClick={onClose} aria-hidden />
      )}
      <aside
        className={cn(
          "flex flex-col overflow-hidden rounded-[16px] border border-line bg-white",
          "fixed inset-y-0 left-0 z-[60] w-[292px] max-w-[85vw] overflow-y-auto rounded-none transition-transform lg:sticky lg:top-[148px] lg:z-auto lg:w-auto lg:translate-x-0 lg:rounded-[16px]",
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
              <>
                <button
                  type="button"
                  onClick={clearFilters}
                  className="text-[13px] font-bold text-lime-dark hover:underline"
                >
                  Clear
                </button>
                <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-full bg-lime px-1.5 font-mono text-[10.5px] text-ink">
                  {activeCount}
                </span>
              </>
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
            <PriceField
              label="Minimum price"
              value={minField}
              hint={facets?.price.min != null ? formatAmount(facets.price.min) : "Min"}
              active={state.minPrice !== undefined}
              onChange={(value) => setDraft([value, maxField])}
              onCommit={commitPrice}
            />
            <span className="h-px w-2 flex-none bg-line-hover" />
            <PriceField
              label="Maximum price"
              value={maxField}
              hint={facets?.price.max != null ? formatAmount(facets.price.max) : "Max"}
              active={state.maxPrice !== undefined}
              onChange={(value) => setDraft([minField, value])}
              onCommit={commitPrice}
            />
          </div>

          {facets && (
            <div className="flex flex-col gap-[11px]">
              {facets.price.ranges.map((range) => {
                const active = state.minPrice === range.min && state.maxPrice === range.max;
                const empty = range.count === 0 && !active;
                return (
                  <button
                    key={`${range.min}-${range.max}`}
                    type="button"
                    aria-pressed={active}
                    disabled={empty}
                    onClick={() => {
                      setDraft(null);
                      onApplyFilters(
                        active
                          ? { minPrice: undefined, maxPrice: undefined }
                          : { minPrice: range.min, maxPrice: range.max }
                      );
                    }}
                    className="flex items-center gap-2.5 text-left disabled:cursor-not-allowed"
                  >
                    <span
                      className={cn(
                        "flex h-[17px] w-[17px] flex-none items-center justify-center rounded-full",
                        active ? "bg-ink" : "border-[1.5px] border-line-control"
                      )}
                    >
                      {active && <span className="h-[7px] w-[7px] rounded-full bg-lime" />}
                    </span>
                    <span
                      className={cn(
                        "flex-1 text-sm",
                        active && "font-semibold text-ink",
                        !active && (empty ? "text-ink-faint" : "text-ink-soft")
                      )}
                    >
                      {rangeLabel(range)}
                    </span>
                    <Count value={range.count} />
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Category */}
        <div className="flex flex-col gap-[13px] border-b border-line-soft p-5">
          <MonoLabel>Category</MonoLabel>
          {(categories ?? []).map((category) => {
            const slug = category.slug || toSlug(category.name);
            const checked = state.categories.includes(slug);
            const count = categoryCount(slug);
            const empty = count === 0 && !checked;
            return (
              <label
                key={category.id}
                className={cn(
                  "flex items-center gap-2.5",
                  empty ? "cursor-not-allowed" : "cursor-pointer"
                )}
              >
                <input
                  type="checkbox"
                  className="peer sr-only"
                  checked={checked}
                  disabled={empty}
                  onChange={() =>
                    onApplyFilters((current) => ({
                      categories: toggleValue(current.categories, slug),
                    }))
                  }
                />
                <span
                  className={cn(
                    "flex h-[17px] w-[17px] flex-none items-center justify-center rounded-[5px] peer-focus-visible:ring-2 peer-focus-visible:ring-ring",
                    checked ? "bg-ink" : "border-[1.5px] border-line-control"
                  )}
                >
                  {checked && <Check className="h-[11px] w-[11px] text-lime" strokeWidth={3.4} />}
                </span>
                <span
                  className={cn(
                    "flex-1 text-sm",
                    checked && "font-semibold text-ink",
                    !checked && (empty ? "text-ink-faint" : "text-ink-soft")
                  )}
                >
                  {category.name}
                </span>
                <Count value={count} />
              </label>
            );
          })}
        </div>

        {/* Condition */}
        <div className="flex flex-col gap-3 p-5">
          <MonoLabel>Condition</MonoLabel>
          <div className="flex flex-wrap gap-[7px]">
            {PRODUCT_CONDITIONS.map((c) => {
              const active = state.conditions.includes(c.value);
              const count = conditionCount(c.value);
              return (
                <button
                  key={c.value}
                  type="button"
                  aria-pressed={active}
                  disabled={count === 0 && !active}
                  onClick={() =>
                    onApplyFilters((current) => ({
                      conditions: toggleValue(current.conditions, c.value),
                    }))
                  }
                  className={cn(
                    "flex items-center gap-1.5 rounded-full px-3 py-[7px] text-[13px] transition-colors disabled:cursor-not-allowed disabled:opacity-40",
                    active
                      ? "bg-ink font-semibold text-paper"
                      : "border border-line font-medium text-ink-soft enabled:hover:border-ink"
                  )}
                >
                  {c.label}
                  {!active && <Count value={count} />}
                </button>
              );
            })}
          </div>
        </div>

        <div className="sticky bottom-0 mt-auto border-t border-line-soft bg-white p-4 lg:hidden">
          <button
            type="button"
            onClick={onClose}
            className="h-11 w-full rounded-full bg-ink text-sm font-bold text-paper"
          >
            Show {total.toLocaleString("en-US")} item{total === 1 ? "" : "s"}
          </button>
        </div>
      </aside>
    </>
  );
};

export default FilterSidebar;
