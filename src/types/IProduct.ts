export interface Category {
  id: string;
  name: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
}

export interface Image {
  id: string;
  url: string;
  publicId: string;
  isMain: boolean;
  order: number;
  productId: string;
  createdAt: string;
  updatedAt: string;
}

export enum ProductCondition {
  NEW = "new",
  LIKE_NEW = "like_new",
  GOOD = "good",
  FAIR = "fair",
  POOR = "poor",
}

export enum ProductStatus {
  ACTIVE = "active",
  SOLD = "sold",
  HIDDEN = "hidden",
  RESERVED = "reserved",
}

export interface SellerSummary {
  id: string;
  name?: string | null;
  email?: string | null;
  avatarUrl?: string | null;
  rating?: number | null;
}

export interface Product {
  id: string;
  title: string;
  description: string;
  price: number;
  originalPrice: number | null;
  condition: ProductCondition;
  status: ProductStatus;
  /** The seller's free specs list (e.g. "Model", "Year bought"), shown as typed. */
  attributes: Record<string, string> | null;
  /** A city or area, as text. */
  location: string | null;
  brand: string | null;
  quantity: number;
  viewCount: number;
  favoriteCount: number;
  categoryId: string;
  category?: Category | null;
  sellerId: string;
  seller?: SellerSummary | null;
  createdAt: string;
  updatedAt: string;
  isFavorited?: boolean;
}

/**
 * List endpoints send only the cover photo (`images[0]`); the single-product
 * endpoints send every photo, main first.
 */
export interface ProductWithImages extends Product {
  images?: Image[];
}

export interface ProductListResponse {
  products: (Product | ProductWithImages)[];
  total: number;
  page: number;
  totalPages: number;
}

// GET /products/facets. A category or condition with no listings is left out.
export interface ProductFacets {
  price: {
    // null when nothing matches
    min: number | null;
    max: number | null;
    ranges: { min?: number; max?: number; count: number }[];
  };
  categories: { slug: string; count: number }[];
  conditions: { value: ProductCondition; count: number }[];
}
