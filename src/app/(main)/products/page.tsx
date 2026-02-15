"use client";

import ActiveFilterChips from "@/components/products/activeFilterChips";
import FilterSidebar from "@/components/products/filterSidebar";
import ProductListings from "@/components/products/productListing";
import MainPadding from "@/components/theme/MainPadding";
import { Button } from "@/components/ui/button";
import {
  ProductSearchState,
  ProductSortOption,
  getDefaultSort,
  parseProductSearchState,
  serializeProductSearchState,
} from "@/lib/product-search-state";
import { useGetCategories } from "@/services/queries/categoryQueries";
import { SlidersHorizontal } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useMemo, useState } from "react";

const toSlug = (value: string) =>
  value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

function ProductPage() {
  const [filterOpen, setFilterOpen] = useState(false);
  const router = useRouter();
  const searchParams = useSearchParams();
  const state = parseProductSearchState(searchParams);
  const { data: categories } = useGetCategories();

  const selectedCategory = useMemo(
    () =>
      categories?.find(
        (category) => (category.slug || toSlug(category.name)) === state.category,
      ),
    [categories, state.category],
  );

  const pushState = (nextState: ProductSearchState) => {
    const query = serializeProductSearchState(nextState).toString();
    router.push(query ? `/products?${query}` : "/products");
  };

  const updateState = (
    patch: Partial<ProductSearchState>,
    options?: { resetPage?: boolean },
  ) => {
    const resetPage = options?.resetPage ?? true;
    pushState({
      ...state,
      ...patch,
      page: resetPage ? 1 : (patch.page ?? state.page),
    });
  };

  const clearFilters = () => {
    updateState({
      category: undefined,
      minPrice: undefined,
      maxPrice: undefined,
    });
  };

  const clearAll = () => {
    pushState({
      q: undefined,
      category: undefined,
      minPrice: undefined,
      maxPrice: undefined,
      sort: getDefaultSort(undefined),
      page: 1,
    });
  };

  return (
    <div className="bg-[radial-gradient(circle_at_top_left,_rgba(254,243,199,0.45),_transparent_45%),radial-gradient(circle_at_top_right,_rgba(204,251,241,0.45),_transparent_40%),#f8fafc]">
      <MainPadding className="pt-8 pb-5 md:pt-10 md:pb-6">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
              Product Browsing
            </p>
            <h1 className="text-2xl font-black tracking-tight text-slate-900 md:text-3xl">
              {selectedCategory?.name
                ? `${selectedCategory.name} Picks`
                : state.q
                  ? `Results for ${state.q}`
                  : "Discover Fresh Listings"}
            </h1>
          </div>
          <Button
            className="h-10 rounded-xl lg:hidden"
            onClick={() => setFilterOpen(true)}
            type="button"
            variant="outline"
          >
            <SlidersHorizontal size={16} />
            <span className="ml-2">Filters</span>
          </Button>
        </div>
      </MainPadding>

      <MainPadding className="pb-12 flex flex-col gap-8 lg:flex-row">
        <FilterSidebar
          isOpen={filterOpen}
          onApplyFilters={(filters) => updateState(filters)}
          onClearAll={clearAll}
          onClearFilters={clearFilters}
          onClose={() => setFilterOpen(false)}
          state={state}
        />

        <div className="flex-1">
          <ActiveFilterChips
            categoryName={selectedCategory?.name}
            maxPrice={state.maxPrice}
            minPrice={state.minPrice}
            onClearAll={clearAll}
            onClearFilters={clearFilters}
            onRemoveCategory={() => updateState({ category: undefined })}
            onRemovePrice={() =>
              updateState({ minPrice: undefined, maxPrice: undefined })
            }
            onRemoveQuery={() => {
              const nextSort =
                state.sort === "relevance"
                  ? getDefaultSort(undefined)
                  : state.sort;
              updateState({ q: undefined, sort: nextSort });
            }}
            query={state.q}
          />

          <ProductListings
            onPageChange={(page) => updateState({ page }, { resetPage: false })}
            onSortChange={(sort: ProductSortOption) => updateState({ sort })}
            state={state}
          />
        </div>
      </MainPadding>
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
