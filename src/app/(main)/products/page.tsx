"use client";

import FilterSidebar, { type AppliedFilters } from "@/components/products/filterSidebar";
import ListingToolbar, { type ListingView } from "@/components/products/listingToolbar";
import ProductListings from "@/components/products/productListing";
import {
  ProductSearchState,
  ProductSortOption,
  getDefaultSort,
  parseProductSearchState,
  serializeProductSearchState,
} from "@/lib/product-search-state";
import { useGetCategories } from "@/services/queries/categoryQueries";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useMemo, useState } from "react";

const toSlug = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

function ProductPage() {
  const [filterOpen, setFilterOpen] = useState(false);
  const [view, setView] = useState<ListingView>("grid");
  const [total, setTotal] = useState(0);
  const router = useRouter();
  const searchParams = useSearchParams();
  const state = parseProductSearchState(searchParams);
  const { data: categories } = useGetCategories();

  const selectedCategory = useMemo(
    () =>
      categories?.find((category) => (category.slug || toSlug(category.name)) === state.category),
    [categories, state.category]
  );

  const pushState = (nextState: ProductSearchState) => {
    const query = serializeProductSearchState(nextState).toString();
    router.push(query ? `/products?${query}` : "/products", { scroll: false });
  };

  // "Load more" owns paging now, so every filter change resets to page 1.
  const updateState = (patch: Partial<ProductSearchState>) =>
    pushState({ ...state, ...patch, page: 1 });

  const clearAll = () =>
    pushState({
      q: undefined,
      category: undefined,
      minPrice: undefined,
      maxPrice: undefined,
      condition: undefined,
      sort: getDefaultSort(undefined),
      page: 1,
    });

  const handleTotalChange = useCallback((next: number) => setTotal(next), []);

  const heading = state.q ? `Results for “${state.q}”` : (selectedCategory?.name ?? "All listings");

  return (
    <div className="bg-paper">
      <div className="shell-wide pt-6">
        <div className="flex flex-wrap items-baseline gap-x-3.5 gap-y-1">
          <h1 className="text-[34px] font-black leading-none tracking-[-0.045em]">{heading}</h1>
          <span className="font-mono text-[12.5px] text-ink-meta">
            {total.toLocaleString()} item{total === 1 ? "" : "s"}
          </span>
        </div>
      </div>

      <ListingToolbar
        categoryName={selectedCategory?.name}
        onClearAll={clearAll}
        onOpenFilters={() => setFilterOpen(true)}
        onSortChange={(sort: ProductSortOption) => updateState({ sort })}
        onUpdate={updateState}
        onViewChange={setView}
        state={state}
        view={view}
      />

      <div className="shell-wide grid items-start gap-8 pb-24 pt-6 lg:grid-cols-[252px_1fr]">
        <FilterSidebar
          isOpen={filterOpen}
          onApplyFilters={(filters: Partial<AppliedFilters>) => updateState(filters)}
          onClose={() => setFilterOpen(false)}
          state={state}
        />

        <ProductListings onTotalChange={handleTotalChange} state={state} view={view} />
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense>
      <ProductPage />
    </Suspense>
  );
}
