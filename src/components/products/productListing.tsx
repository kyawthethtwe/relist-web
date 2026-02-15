"use client";

import {
  ProductSearchState,
  ProductSortOption,
  toProductsApiQuery,
} from "@/lib/product-search-state";
import { useGetProducts } from "@/services/queries/productQueries";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import React from "react";
import RenderPagination from "../pagination";
import { Loading } from "../theme/Loading";
import ProductCard from "./product-card";
import { Compass } from "lucide-react";

interface ProductListingsProps {
  state: ProductSearchState;
  onSortChange: (sort: ProductSortOption) => void;
  onPageChange: (page: number) => void;
}

const ProductListings: React.FC<ProductListingsProps> = ({
  state,
  onSortChange,
  onPageChange,
}) => {
  const params = toProductsApiQuery(state, 12);
  const { data, isLoading, isError } = useGetProducts(params);
  const { products: paginatedProducts, total, totalPages } = data || {};

  const sortOptions: Array<{ value: ProductSortOption; label: string }> = [
    ...(state.q ? [{ value: "relevance" as const, label: "Relevance" }] : []),
    { value: "newest", label: "Newest" },
    { value: "featured", label: "Most Popular" },
    { value: "price-low-high", label: "Price: Low to High" },
    { value: "price-high-low", label: "Price: High to Low" },
  ];

  if (isLoading) {
    return <Loading />;
  }

  if (isError) {
    return (
      <div className="flex flex-grow items-center justify-center text-center text-3xl text-primary">
        Something went wrong! Please try again!
      </div>
    );
  }

  if (!paginatedProducts || paginatedProducts.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-16">
        <div className="mb-3 rounded-full bg-amber-100 p-3 text-amber-700">
          <Compass size={20} />
        </div>
        <h3 className="mb-2 text-xl font-semibold text-slate-900">No products found</h3>
        <p className="text-slate-500">Try adjusting your search or filter criteria</p>
      </div>
    );
  }

  return (
    <div className="flex-1 pt-1 md:pt-2">
      <div className="mb-5 flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm">
        <p className="text-sm text-slate-600">
          Showing {paginatedProducts.length} of {total} products
        </p>
        <Select
          onValueChange={(value) => onSortChange(value as ProductSortOption)}
          value={state.sort}
        >
          <SelectTrigger className="w-[190px]">
            <SelectValue placeholder="Sort by" />
          </SelectTrigger>
          <SelectContent>
            {sortOptions.map((option) => (
              <SelectItem key={option.value} value={option.value}>
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="grid w-full grid-cols-2 gap-2 sm:gap-3 md:gap-5 lg:grid-cols-3">
        {paginatedProducts.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </div>

      {totalPages && totalPages > 1 && (
        <RenderPagination
          className="my-16"
          currentPage={state.page}
          nextPage={() => onPageChange(Math.min(state.page + 1, totalPages))}
          onPageChange={onPageChange}
          prevPage={() => onPageChange(Math.max(state.page - 1, 1))}
          totalPages={totalPages}
        />
      )}
    </div>
  );
};

export default ProductListings;
