import axiosInstance from "@/services/axios.config";
import { ProductListResponse, ProductWithImages } from "@/types/IProduct";

export interface ProductQuery {
  page?: number;
  limit?: number;
  search?: string;
  categoryId?: string;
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

// Upload a 3D model file (.glb/.gltf); returns its hosted URL
export const uploadProductModel = async (file: File): Promise<{ url: string }> => {
  const formData = new FormData();
  formData.append("model", file);
  const response = await axiosInstance.post<{ url: string }>("/images/upload/model", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    timeout: 60000, // model files are larger than the default 5s allows
  });
  return response.data;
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
  quantity: number;
  condition: string;
  status?: string;
  attributes?: Record<string, string>;
  location?: string;
  latitude?: number;
  longitude?: number;
  categoryId: string;
  isNegotiable?: boolean;
  originalPrice?: number;
  brand?: string;
  model?: string;
  yearOfPurchase?: number;
  hasWarranty?: boolean;
  warrantyExpiration?: string;
  reasonForSelling?: string;
  isUrgentSale?: boolean;
  availableUntil?: string;
  modelUrl?: string;
}

export const createProduct = async (
  data: CreateProductPayload,
  imageFiles: File[]
): Promise<ProductWithImages> => {
  const formData = new FormData();

  // Add all product fields to FormData
  formData.append("title", data.title);
  formData.append("description", data.description);
  formData.append("price", data.price.toString());
  formData.append("quantity", data.quantity.toString());
  formData.append("condition", data.condition);
  formData.append("categoryId", data.categoryId);

  if (data.status) formData.append("status", data.status);
  if (data.location) formData.append("location", data.location);
  if (data.latitude) formData.append("latitude", data.latitude.toString());
  if (data.longitude) formData.append("longitude", data.longitude.toString());
  if (data.brand) formData.append("brand", data.brand);
  if (data.model) formData.append("model", data.model);
  if (data.yearOfPurchase) formData.append("yearOfPurchase", data.yearOfPurchase.toString());
  if (data.originalPrice) formData.append("originalPrice", data.originalPrice.toString());
  if (data.reasonForSelling) formData.append("reasonForSelling", data.reasonForSelling);

  formData.append("isNegotiable", data.isNegotiable?.toString() || "false");
  formData.append("hasWarranty", data.hasWarranty?.toString() || "false");
  formData.append("isUrgentSale", data.isUrgentSale?.toString() || "false");

  // Add attributes as JSON string if exists
  if (data.attributes) {
    formData.append("attributes", JSON.stringify(data.attributes));
  }

  // Add dates if exists
  if (data.warrantyExpiration) {
    formData.append("warrantyExpiration", data.warrantyExpiration);
  }
  if (data.availableUntil) {
    formData.append("availableUntil", data.availableUntil);
  }

  // Add image files
  imageFiles.forEach((file) => {
    formData.append("images", file);
  });

  // Add 3D model URL if exists
  if (data.modelUrl) {
    formData.append("modelUrl", data.modelUrl);
  }

  const response = await axiosInstance.post<ProductWithImages>("/products", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
    // Image uploads to Cloudinary happen before the server responds; the
    // global 5s timeout would abort while the server keeps going, causing
    // duplicate submissions on retry
    timeout: 120000,
  });

  return response.data;
};

// New files are added to the listing's gallery; removeImageIds names the
// existing photos to delete. Leaving both empty keeps the gallery as it is.
export const updateProduct = async (
  id: string,
  data: Partial<CreateProductPayload>,
  imageFiles: File[],
  removeImageIds: string[] = []
): Promise<ProductWithImages> => {
  const formData = new FormData();

  Object.entries(data).forEach(([key, value]) => {
    if (value === undefined || value === null) return;

    if (key === "attributes" && typeof value === "object") {
      formData.append(key, JSON.stringify(value));
      return;
    }

    if (value instanceof Date) {
      formData.append(key, value.toISOString());
      return;
    }

    if (typeof value === "boolean" || typeof value === "number") {
      formData.append(key, value.toString());
      return;
    }

    if (typeof value === "string") {
      formData.append(key, value);
      return;
    }

    formData.append(key, JSON.stringify(value));
  });

  imageFiles.forEach((file) => {
    formData.append("images", file);
  });
  removeImageIds.forEach((imageId) => {
    formData.append("removeImageIds", imageId);
  });
  const response = await axiosInstance.patch<ProductWithImages>(`/products/${id}`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
    // Image uploads + deletes happen on the server before it responds; see
    // createProduct
    timeout: 120000,
  });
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
