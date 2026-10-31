import { ProductFacetsQuery, ProductQuery } from "@/services/api/product";
import { ProductCondition } from "@/types/IProduct";
import type { ReadonlyURLSearchParams } from "next/navigation";

export const PRODUCT_SORT_OPTIONS = [
  "relevance",
  "newest",
  "price-low-high",
  "price-high-low",
  "featured",
] as const;

export type ProductSortOption = (typeof PRODUCT_SORT_OPTIONS)[number];

// Mirrors the backend ProductCondition enum; the labels are what the UI shows.
export const PRODUCT_CONDITIONS: Array<{ value: ProductCondition; label: string }> = [
  { value: ProductCondition.NEW, label: "New" },
  { value: ProductCondition.LIKE_NEW, label: "Like new" },
  { value: ProductCondition.GOOD, label: "Good" },
  { value: ProductCondition.FAIR, label: "Fair" },
  { value: ProductCondition.POOR, label: "For parts" },
];

export const conditionLabel = (value?: ProductCondition | null) =>
  PRODUCT_CONDITIONS.find((c) => c.value === value)?.label;

/**
 * Dot colour beside a condition label. The design specifies two values —
 * lime for the top tier and ochre for the middle — so the five-value enum is
 * banded onto those, with the bottom tier falling back to plain grey.
 */
export const conditionDotClass = (value?: ProductCondition | null) => {
  switch (value) {
    case ProductCondition.NEW:
    case ProductCondition.LIKE_NEW:
      return "bg-lime-dark";
    case ProductCondition.GOOD:
    case ProductCondition.FAIR:
      return "bg-ochre";
    default:
      return "bg-ink-faint";
  }
};

const isCondition = (value: string | null): value is ProductCondition =>
  !!value && PRODUCT_CONDITIONS.some((c) => c.value === value);

export interface ProductSearchState {
  q?: string;
  categories: string[];
  minPrice?: number;
  maxPrice?: number;
  conditions: ProductCondition[];
  sort: ProductSortOption;
  page: number;
}

export type ProductStateUpdate =
  | Partial<ProductSearchState>
  | ((current: ProductSearchState) => Partial<ProductSearchState>);

const FALLBACK_PAGE = 1;

export const toggleValue = <T>(list: T[], value: T): T[] =>
  list.includes(value) ? list.filter((item) => item !== value) : [...list, value];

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

export const normalizeProductSearchState = (state: ProductSearchState): ProductSearchState => {
  const q = state.q?.trim() || undefined;
  const sort = q || state.sort !== "relevance" ? state.sort : getDefaultSort(undefined);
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
  searchParams: URLSearchParams | ReadonlyURLSearchParams
): ProductSearchState => {
  const q = searchParams.get("q")?.trim() || undefined;
  const sortParam = searchParams.get("sort");
  const sort = isSortOption(sortParam) ? sortParam : getDefaultSort(q);
  const categories = searchParams.getAll("category");

  return normalizeProductSearchState({
    q,
    categories: categories.length ? categories : searchParams.getAll("categorySlug"),
    minPrice: parseNonNegativeNumber(searchParams.get("minPrice")),
    maxPrice: parseNonNegativeNumber(searchParams.get("maxPrice")),
    conditions: searchParams.getAll("condition").filter(isCondition),
    sort,
    page: parsePositiveInt(searchParams.get("page")) || FALLBACK_PAGE,
  });
};

export const serializeProductSearchState = (state: ProductSearchState): URLSearchParams => {
  const normalized = normalizeProductSearchState(state);
  const params = new URLSearchParams();

  if (normalized.q) {
    params.set("q", normalized.q);
  }

  normalized.categories.forEach((category) => params.append("category", category));

  if (normalized.minPrice !== undefined) {
    params.set("minPrice", normalized.minPrice.toString());
  }

  if (normalized.maxPrice !== undefined) {
    params.set("maxPrice", normalized.maxPrice.toString());
  }

  normalized.conditions.forEach((condition) => params.append("condition", condition));

  if (normalized.sort !== getDefaultSort(normalized.q)) {
    params.set("sort", normalized.sort);
  }

  if (normalized.page > 1) {
    params.set("page", normalized.page.toString());
  }

  return params;
};

export const toProductFacetsQuery = (state: ProductSearchState): ProductFacetsQuery => {
  const normalized = normalizeProductSearchState(state);
  return {
    search: normalized.q,
    categorySlug: normalized.categories.join(",") || undefined,
    minPrice: normalized.minPrice,
    maxPrice: normalized.maxPrice,
    condition: normalized.conditions.join(",") || undefined,
  };
};

export const toProductsApiQuery = (state: ProductSearchState, limit: number): ProductQuery => {
  const normalized = normalizeProductSearchState(state);
  const query: ProductQuery = {
    ...toProductFacetsQuery(normalized),
    page: normalized.page,
    limit,
    includeImages: true,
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
