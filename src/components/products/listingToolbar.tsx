"use client";

import { formatPrice } from "@/lib/money";
import {
  ProductSearchState,
  ProductSortOption,
  ProductStateUpdate,
  conditionLabel,
  toggleValue,
} from "@/lib/product-search-state";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ProductCondition } from "@/types/IProduct";
import { ArrowDownUp, LayoutGrid, Rows3, SlidersHorizontal, X } from "lucide-react";

export type ListingView = "grid" | "list";

interface Chip {
  key: string;
  label: string;
  value: string;
  onRemove: () => void;
}

interface ListingToolbarProps {
  state: ProductSearchState;
  selectedCategories: { slug: string; name: string }[];
  view: ListingView;
  onViewChange: (view: ListingView) => void;
  onSortChange: (sort: ProductSortOption) => void;
  onUpdate: (update: ProductStateUpdate) => void;
  onClearAll: () => void;
  onOpenFilters: () => void;
}

const ListingToolbar: React.FC<ListingToolbarProps> = ({
  state,
  selectedCategories,
  view,
  onViewChange,
  onSortChange,
  onUpdate,
  onClearAll,
  onOpenFilters,
}) => {
  const chips: Chip[] = [];
  if (state.q)
    chips.push({
      key: "q",
      label: "Search",
      value: state.q,
      onRemove: () => onUpdate({ q: undefined }),
    });
  selectedCategories.forEach(({ slug, name }) =>
    chips.push({
      key: `cat-${slug}`,
      label: "Cat",
      value: name,
      onRemove: () =>
        onUpdate((current) => ({ categories: toggleValue(current.categories, slug) })),
    })
  );
  if (state.minPrice !== undefined)
    chips.push({
      key: "min",
      label: "Min",
      value: formatPrice(state.minPrice),
      onRemove: () => onUpdate({ minPrice: undefined }),
    });
  if (state.maxPrice !== undefined)
    chips.push({
      key: "max",
      label: "Max",
      value: formatPrice(state.maxPrice),
      onRemove: () => onUpdate({ maxPrice: undefined }),
    });
  state.conditions.forEach((condition) =>
    chips.push({
      key: `cond-${condition}`,
      label: "Cond",
      value: conditionLabel(condition) ?? condition,
      onRemove: () =>
        onUpdate((current) => ({ conditions: toggleValue(current.conditions, condition) })),
    })
  );

  // Each quick filter maps onto a query the API actually supports.
  const quickFilters: Array<{ label: string; active: boolean; apply: () => void }> = [
    {
      label: "Like new",
      active: state.conditions.includes(ProductCondition.LIKE_NEW),
      apply: () =>
        onUpdate((current) => ({
          conditions: toggleValue(current.conditions, ProductCondition.LIKE_NEW),
        })),
    },
    {
      label: "Newest",
      active: state.sort === "newest",
      apply: () => onSortChange("newest"),
    },
  ];

  const sortOptions: Array<{ value: ProductSortOption; label: string }> = [
    ...(state.q ? [{ value: "relevance" as const, label: "Relevance" }] : []),
    { value: "newest", label: "Newest" },
    { value: "featured", label: "Most popular" },
    { value: "price-low-high", label: "Price: low to high" },
    { value: "price-high-low", label: "Price: high to low" },
  ];

  return (
    <div className="sticky top-[68px] z-40 border-b border-line bg-paper/[0.93] backdrop-blur-[12px]">
      <div className="shell-wide flex items-center gap-4 py-3.5">
        <button
          onClick={onOpenFilters}
          className="flex h-8 flex-none items-center gap-2 rounded-full border border-line-strong px-3 text-[13px] font-semibold transition-colors hover:border-ink lg:hidden"
        >
          <SlidersHorizontal className="h-3.5 w-3.5" />
          Filters
          {chips.length > 0 && (
            <span className="inline-flex h-4 min-w-4 items-center justify-center rounded-full bg-lime px-1 font-mono text-[10px] text-ink">
              {chips.length}
            </span>
          )}
        </button>

        <div className="flex min-w-0 flex-1 items-center gap-[7px]">
          {/* No room beside the sort menu on a phone; the drawer has Clear. */}
          <div className="hidden min-w-0 items-center gap-[7px] overflow-x-auto sm:flex">
            {chips.map((chip) => (
              <span
                key={chip.key}
                className="flex h-8 flex-none items-center gap-[7px] rounded-full bg-ink py-0 pl-[13px] pr-[9px] text-[13px] font-semibold text-paper"
              >
                <span className="font-mono text-[9.5px] uppercase tracking-[0.12em] text-lime-dim">
                  {chip.label}
                </span>
                <span className="max-w-[160px] truncate">{chip.value}</span>
                <button
                  onClick={chip.onRemove}
                  aria-label={`Remove ${chip.label} ${chip.value} filter`}
                  className="text-paper-faint transition-colors hover:text-paper"
                >
                  <X className="h-3 w-3" strokeWidth={2.6} />
                </button>
              </span>
            ))}
          </div>
          {chips.length > 0 && (
            <button
              onClick={onClearAll}
              className="hidden flex-none px-1.5 text-[13px] font-bold text-lime-dark hover:underline sm:block"
            >
              Clear all
            </button>
          )}
        </div>

        <div className="hidden h-[26px] w-px flex-none bg-line xl:block" />

        <div className="hidden flex-none items-center gap-[7px] xl:flex">
          <span className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-ink-faint">
            Quick
          </span>
          {quickFilters.map((q) => (
            <button
              key={q.label}
              onClick={q.apply}
              aria-pressed={q.active}
              className={cn(
                "h-8 rounded-full px-[13px] text-[13px] font-semibold transition-colors",
                q.active
                  ? "bg-ink text-paper"
                  : "border border-line-strong hover:border-ink hover:bg-white"
              )}
            >
              {q.label}
            </button>
          ))}
        </div>

        <div className="hidden h-[26px] w-px flex-none bg-line sm:block" />

        <div className="flex flex-none items-center gap-2">
          <Select onValueChange={(v) => onSortChange(v as ProductSortOption)} value={state.sort}>
            <SelectTrigger
              aria-label="Sort listings"
              className="h-[34px] w-auto gap-[7px] rounded-[9px] border-line bg-white px-3 text-[13.5px] font-semibold shadow-none"
            >
              <ArrowDownUp className="h-[13px] w-[13px] text-ink-faint" strokeWidth={2.2} />
              <SelectValue placeholder="Sort" />
            </SelectTrigger>
            <SelectContent>
              {sortOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>

          <div className="flex gap-0.5 rounded-[9px] bg-line-track p-[3px]">
            {(
              [
                { key: "grid", Icon: LayoutGrid, label: "Grid view" },
                { key: "list", Icon: Rows3, label: "List view" },
              ] as const
            ).map(({ key, Icon, label }) => (
              <button
                key={key}
                onClick={() => onViewChange(key)}
                aria-label={label}
                aria-pressed={view === key}
                className={cn(
                  "flex h-7 w-[30px] items-center justify-center rounded-[6px] transition-colors",
                  view === key
                    ? "bg-white text-ink shadow-[0_1px_2px_rgba(27,28,33,0.1)]"
                    : "text-ink-faint hover:bg-line-hover/60"
                )}
              >
                <Icon className="h-3.5 w-3.5" strokeWidth={1.9} />
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ListingToolbar;
