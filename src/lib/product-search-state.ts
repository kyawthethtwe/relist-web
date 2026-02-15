import { ProductQuery } from "@/services/api/product";
import type { ReadonlyURLSearchParams } from "next/navigation";

export const PRODUCT_SORT_OPTIONS = [
  "relevance",
  "newest",
  "price-low-high",
  "price-high-low",
  "featured",
] as const;

export type ProductSortOption = (typeof PRODUCT_SORT_OPTIONS)[number];

export interface ProductSearchState {
  q?: string;
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  sort: ProductSortOption;
  page: number;
}

const FALLBACK_PAGE = 1;

const parsePositiveInt = (value: string | null): number | undefined => {
  if (!value) return undefined;
  const parsed = Number.parseInt(value, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
};

const parseNonNegativeNumber = (value: string | null): number | undefined => {
  if (!value) return undefined;
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : undefined;
};

const isSortOption = (value: string | null): value is ProductSortOption => {
  if (!value) return false;
  return (PRODUCT_SORT_OPTIONS as readonly string[]).includes(value);
};

export const getDefaultSort = (query?: string): ProductSortOption =>
  query ? "relevance" : "newest";

export const normalizeProductSearchState = (
  state: ProductSearchState,
): ProductSearchState => {
  const q = state.q?.trim() || undefined;
  const sort =
    q || state.sort !== "relevance" ? state.sort : getDefaultSort(undefined);
  const page = state.page > 0 ? state.page : FALLBACK_PAGE;

  let minPrice = state.minPrice;
  let maxPrice = state.maxPrice;

  if (
    minPrice !== undefined &&
    maxPrice !== undefined &&
    Number.isFinite(minPrice) &&
    Number.isFinite(maxPrice) &&
    minPrice > maxPrice
  ) {
    [minPrice, maxPrice] = [maxPrice, minPrice];
  }

  return {
    ...state,
    q,
    minPrice,
    maxPrice,
    sort,
    page,
  };
};

export const parseProductSearchState = (
  searchParams: URLSearchParams | ReadonlyURLSearchParams,
): ProductSearchState => {
  const q = searchParams.get("q")?.trim() || undefined;
  const sortParam = searchParams.get("sort");
  const sort = isSortOption(sortParam) ? sortParam : getDefaultSort(q);

  return normalizeProductSearchState({
    q,
    category:
      searchParams.get("category") ||
      searchParams.get("categorySlug") ||
      undefined,
    minPrice: parseNonNegativeNumber(searchParams.get("minPrice")),
    maxPrice: parseNonNegativeNumber(searchParams.get("maxPrice")),
    sort,
    page: parsePositiveInt(searchParams.get("page")) || FALLBACK_PAGE,
  });
};

export const serializeProductSearchState = (
  state: ProductSearchState,
): URLSearchParams => {
  const normalized = normalizeProductSearchState(state);
  const params = new URLSearchParams();

  if (normalized.q) {
    params.set("q", normalized.q);
  }

  if (normalized.category) {
    params.set("category", normalized.category);
  }

  if (normalized.minPrice !== undefined) {
    params.set("minPrice", normalized.minPrice.toString());
  }

  if (normalized.maxPrice !== undefined) {
    params.set("maxPrice", normalized.maxPrice.toString());
  }

  if (normalized.sort !== getDefaultSort(normalized.q)) {
    params.set("sort", normalized.sort);
  }

  if (normalized.page > 1) {
    params.set("page", normalized.page.toString());
  }

  return params;
};

export const toProductsApiQuery = (
  state: ProductSearchState,
  limit: number,
): ProductQuery => {
  const normalized = normalizeProductSearchState(state);
  const query: ProductQuery = {
    page: normalized.page,
    limit,
    search: normalized.q,
    categorySlug: normalized.category,
    minPrice: normalized.minPrice,
    maxPrice: normalized.maxPrice,
  };

  if (normalized.sort === "relevance") {
    query.sortBy = "relevance";
    query.sortOrder = "DESC";
    return query;
  }

  if (normalized.sort === "featured") {
    query.sortBy = "viewCount";
    query.sortOrder = "DESC";
    return query;
  }

  if (normalized.sort === "newest") {
    query.sortBy = "createdAt";
    query.sortOrder = "DESC";
    return query;
  }

  if (normalized.sort === "price-high-low") {
    query.sortBy = "price";
    query.sortOrder = "DESC";
    return query;
  }

  query.sortBy = "price";
  query.sortOrder = "ASC";
  return query;
};
