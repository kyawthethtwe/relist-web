import axiosInstance from "@/services/axios.config";
import type {
  ProductFacets,
  ProductListResponse,
  ProductStatus,
  ProductWithImages,
} from "@/types/IProduct";

export interface ProductQuery {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: string;
  // categorySlug and condition take one value or a comma-separated list
  categorySlug?: string;
  includeImages?: boolean;
  condition?: string;
  minPrice?: number;
  maxPrice?: number;
  location?: string;
  sellerId?: string;
  userId?: string;
  status?: string;
  sortBy?: string;
  sortOrder?: "ASC" | "DESC";
}

export const getProducts = async (params: ProductQuery = {}): Promise<ProductListResponse> => {
  const response = await axiosInstance.get<ProductListResponse>("/products", { params });
  return response.data;
};

export type ProductFacetsQuery = Pick<
  ProductQuery,
  "search" | "categorySlug" | "condition" | "minPrice" | "maxPrice"
>;

export const getProductFacets = async (params: ProductFacetsQuery): Promise<ProductFacets> => {
  const response = await axiosInstance.get<ProductFacets>("/products/facets", { params });
  return response.data;
};

export const getSingleProduct = async (id: string) => {
  const response = await axiosInstance.get<ProductWithImages>(`/products/${id}`);
  const product = response.data;
  return {
    ...product,
    images: product.images ?? [],
  } satisfies ProductWithImages;
};

// One of the signed-in seller's own listings, in any status, for the edit
// page. Authenticated, so an expired token is refreshed; the public route
// above treats it as anonymous and answers 404 for a hidden listing.
export const getMyProduct = async (id: string) => {
  const response = await axiosInstance.get<ProductWithImages>(`/products/my-products/${id}`);
  const product = response.data;
  return {
    ...product,
    images: product.images ?? [],
  } satisfies ProductWithImages;
};

// Related products = other active items in the same category
export const getRelatedProducts = async (
  categoryId: string,
  excludeProductId: string
): Promise<ProductWithImages[]> => {
  const response = await axiosInstance.get<ProductListResponse>("/products", {
    params: { categoryId, limit: 5, includeImages: true },
  });
  return response.data.products.filter((product) => product.id !== excludeProductId).slice(0, 4);
};

export interface CreateProductPayload {
  title: string;
  description: string;
  price: number;
  originalPrice?: number;
  condition: string;
  categoryId: string;
  location?: string;
  brand?: string;
  /** Defaults to 1 on the server. */
  quantity?: number;
  attributes?: Record<string, string>;
}

export type UpdateProductPayload = Partial<CreateProductPayload> & { status?: ProductStatus };

// The multipart body for both create and update. Undefined fields are left
// out, so an update only changes what it names.
const toProductFormData = (
  data: UpdateProductPayload,
  imageFiles: File[],
  removeImageIds: string[] = []
) => {
  const formData = new FormData();
  Object.entries(data).forEach(([key, value]) => {
    if (value === undefined || value === null) return;
    formData.append(key, key === "attributes" ? JSON.stringify(value) : String(value));
  });
  imageFiles.forEach((file) => formData.append("images", file));
  removeImageIds.forEach((imageId) => formData.append("removeImageIds", imageId));
  return formData;
};

export const createProduct = async (
  data: CreateProductPayload,
  imageFiles: File[]
): Promise<ProductWithImages> => {
  const response = await axiosInstance.post<ProductWithImages>(
    "/products",
    toProductFormData(data, imageFiles),
    {
      headers: { "Content-Type": "multipart/form-data" },
      // Image uploads to Cloudinary happen before the server responds; the
      // global 5s timeout would abort while the server keeps going, causing
      // duplicate submissions on retry
      timeout: 120000,
    }
  );
  return response.data;
};

// New files are added to the listing's gallery; removeImageIds names the
// existing photos to delete. Leaving both empty keeps the gallery as it is.
export const updateProduct = async (
  id: string,
  data: UpdateProductPayload,
  imageFiles: File[],
  removeImageIds: string[] = []
): Promise<ProductWithImages> => {
  const response = await axiosInstance.patch<ProductWithImages>(
    `/products/${id}`,
    toProductFormData(data, imageFiles, removeImageIds),
    {
      headers: { "Content-Type": "multipart/form-data" },
      // Image uploads + deletes happen on the server before it responds; see
      // createProduct
      timeout: 120000,
    }
  );
  return response.data;
};

export const getUserProducts = async () => {
  const response = await axiosInstance.get<ProductWithImages[]>(`/products/my-products`);
  const products = response.data;
  return products.map((product) => ({
    ...product,
    images: product.images ?? [],
  })) as ProductWithImages[];
};

export const deleteProduct = async (id: string) => {
  await axiosInstance.delete(`/products/${id}`);
};

export interface FavoriteResponse {
  isFavorited: boolean;
  favoriteCount: number;
  message: string;
}

// Idempotent set/unset rather than the PATCH toggle: a double click or a
// retried request lands on the state the user asked for instead of flipping
// it back.
export const addFavorite = async (id: string): Promise<FavoriteResponse> => {
  const response = await axiosInstance.put<FavoriteResponse>(`/products/${id}/favorite`);
  return response.data;
};

export const removeFavorite = async (id: string): Promise<FavoriteResponse> => {
  const response = await axiosInstance.delete<FavoriteResponse>(`/products/${id}/favorite`);
  return response.data;
};

export const getUserFavorites = async (params?: ProductQuery): Promise<ProductListResponse> => {
  const response = await axiosInstance.get<ProductListResponse>("/products/favorites/my", {
    params,
  });
  return response.data;
};
