"use client";

import { Button } from "@/components/ui/button";
import { Sparkles, X } from "lucide-react";

interface ActiveFilterChipsProps {
  query?: string;
  categoryName?: string;
  minPrice?: number;
  maxPrice?: number;
  onRemoveQuery: () => void;
  onRemoveCategory: () => void;
  onRemovePrice: () => void;
  onClearFilters: () => void;
  onClearAll: () => void;
}

const chipClassName =
  "inline-flex items-center gap-1.5 rounded-full border border-teal-100 bg-teal-50/70 px-3 py-1.5 text-xs font-semibold text-teal-700 transition-colors hover:bg-teal-100";

const ActiveFilterChips: React.FC<ActiveFilterChipsProps> = ({
  query,
  categoryName,
  minPrice,
  maxPrice,
  onRemoveQuery,
  onRemoveCategory,
  onRemovePrice,
  onClearFilters,
  onClearAll,
}) => {
  const hasFilters =
    Boolean(categoryName) || minPrice !== undefined || maxPrice !== undefined;
  const hasAny = Boolean(query) || hasFilters;

  if (!hasAny) {
    return null;
  }

  return (
    <div className="mb-6 flex flex-wrap items-center gap-2">
      <span className="inline-flex items-center gap-1 text-xs font-semibold uppercase tracking-wide text-slate-500">
        <Sparkles size={14} />
        Active
      </span>
      {query && (
        <button className={chipClassName} onClick={onRemoveQuery} type="button">
          <span>Search: {query}</span>
          <X size={14} />
        </button>
      )}

      {categoryName && (
        <button
          className={chipClassName}
          onClick={onRemoveCategory}
          type="button"
        >
          <span>Category: {categoryName}</span>
          <X size={14} />
        </button>
      )}

      {(minPrice !== undefined || maxPrice !== undefined) && (
        <button className={chipClassName} onClick={onRemovePrice} type="button">
          <span>
            Price: ${minPrice ?? 0} - ${maxPrice ?? "Any"}
          </span>
          <X size={14} />
        </button>
      )}

      {hasFilters && (
        <Button
          className="h-8 rounded-full px-3 text-xs"
          onClick={onClearFilters}
          type="button"
          variant="outline"
        >
          Clear Filters
        </Button>
      )}

      <Button
        className="h-8 rounded-full px-3 text-xs"
        onClick={onClearAll}
        type="button"
        variant="ghost"
      >
        Clear All
      </Button>
    </div>
  );
};

export default ActiveFilterChips;
