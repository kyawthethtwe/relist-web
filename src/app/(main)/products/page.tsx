"use client";

import FilterSidebar from "@/components/products/filterSidebar";
import ListingToolbar, { type ListingView } from "@/components/products/listingToolbar";
import ProductListings from "@/components/products/productListing";
import {
  ProductSearchState,
  ProductSortOption,
  ProductStateUpdate,
  getDefaultSort,
  parseProductSearchState,
  serializeProductSearchState,
} from "@/lib/product-search-state";
import { useGetCategories } from "@/services/queries/categoryQueries";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useState } from "react";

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
  const searchParams = useSearchParams();
  const state = parseProductSearchState(searchParams);
  const { data: categories } = useGetCategories();

  const selectedCategories = (categories ?? [])
    .map((category) => ({ slug: category.slug || toSlug(category.name), name: category.name }))
    .filter(({ slug }) => state.categories.includes(slug));

  // Not router.push: this page's data is all client-side, so a filter change has
  // no server work to wait for. Next syncs useSearchParams with history calls.
  const pushState = (nextState: ProductSearchState) => {
    const query = serializeProductSearchState(nextState).toString();
    window.history.pushState(null, "", query ? `/products?${query}` : "/products");
  };

  // "Load more" owns paging now, so every filter change resets to page 1.
  // Starts from the URL, not `state`: that only catches up on the next render,
  // and a price's blur and the click that caused it land before then.
  const updateState = (update: ProductStateUpdate) => {
    const current = parseProductSearchState(new URLSearchParams(window.location.search));
    const patch = typeof update === "function" ? update(current) : update;
    pushState({ ...current, ...patch, page: 1 });
  };

  const clearAll = () =>
    pushState({
      q: undefined,
      categories: [],
      minPrice: undefined,
      maxPrice: undefined,
      conditions: [],
      sort: getDefaultSort(undefined),
      page: 1,
    });

  const handleTotalChange = useCallback((next: number) => setTotal(next), []);

  const categoryHeading =
    selectedCategories.length > 1
      ? `${selectedCategories.length} categories`
      : selectedCategories[0]?.name;
  const heading = state.q ? `Results for “${state.q}”` : (categoryHeading ?? "All listings");

  return (
    <div className="bg-paper">
      {/* No visible title on this page, but screen readers still need one. */}
      <h1 className="sr-only">{heading}</h1>

      <ListingToolbar
        onClearAll={clearAll}
        onOpenFilters={() => setFilterOpen(true)}
        onSortChange={(sort: ProductSortOption) => updateState({ sort })}
        onUpdate={updateState}
        onViewChange={setView}
        selectedCategories={selectedCategories}
        state={state}
        view={view}
      />

      <div className="shell-wide grid items-start gap-8 pb-24 pt-6 lg:grid-cols-[252px_1fr]">
        <FilterSidebar
          isOpen={filterOpen}
          onApplyFilters={updateState}
          onClose={() => setFilterOpen(false)}
          state={state}
          total={total}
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
