import axiosInstance from "@/services/axios.config";
import {
  ProductCondition,
  ProductListResponse,
  ProductStatus,
  ProductWithImages,
} from "@/types/IProduct";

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

const nowIso = new Date().toISOString();

const relatedProducts: ProductWithImages[] = [
  {
    id: "prod-1",
    title: "Classic Red Jogger Sweatpants",
    description:
      "Experience ultimate comfort with our red jogger sweatpants, perfect for both workout sessions and lounging at home.",
    price: 98,
    condition: ProductCondition.GOOD,
    status: ProductStatus.ACTIVE,
    attributes: null,
    location: null,
    latitude: null,
    longitude: null,
    sellerId: "seller-1",
    seller: null,
    favoritedBy: [],
    categoryId: "cat-clothes",
    category: { id: "cat-clothes", name: "Clothes", slug: "clothes" },
    isNegotiable: false,
    isAvailable: true,
    viewCount: 0,
    favoriteCount: 0,
    quantity: 10,
    originalPrice: 120,
    brand: "ComfortWear",
    model: null,
    yearOfPurchase: null,
    hasWarranty: false,
    warrantyExpiration: null,
    reasonForSelling: null,
    isUrgentSale: false,
    availableUntil: null,
    createdAt: nowIso,
    updatedAt: nowIso,
    images: [
      {
        id: "img-1",
        url: "https://i.imgur.com/9LFjwpI.jpeg",
        createdAt: nowIso,
        updatedAt: nowIso,
      },
    ],
  },
  {
    id: "prod-2",
    title: "Wireless Noise Cancelling Headphones",
    description: "Immersive sound with long-lasting comfort and superior noise cancellation.",
    price: 249.99,
    condition: ProductCondition.LIKE_NEW,
    status: ProductStatus.ACTIVE,
    attributes: null,
    location: null,
    latitude: null,
    longitude: null,
    sellerId: "seller-2",
    seller: null,
    favoritedBy: [],
    categoryId: "cat-electronics",
    category: { id: "cat-electronics", name: "Electronics", slug: "electronics" },
    isNegotiable: true,
    isAvailable: true,
    viewCount: 0,
    favoriteCount: 0,
    quantity: 5,
    originalPrice: 299.99,
    brand: "AudioMax",
    model: "AX-NC500",
    yearOfPurchase: 2024,
    hasWarranty: true,
    warrantyExpiration: nowIso,
    reasonForSelling: "Upgraded to new model",
    isUrgentSale: false,
    availableUntil: null,
    createdAt: nowIso,
    updatedAt: nowIso,
    images: [
      {
        id: "img-2",
        url: "https://i.imgur.com/9LFjwpI.jpeg",
        createdAt: nowIso,
        updatedAt: nowIso,
      },
    ],
  },
  {
    id: "prod-3",
    title: "Mid-Century Modern Armchair",
    description:
      "Stylish and comfortable armchair crafted with premium fabric and solid wood legs.",
    price: 320,
    condition: ProductCondition.GOOD,
    status: ProductStatus.ACTIVE,
    attributes: null,
    location: null,
    latitude: null,
    longitude: null,
    sellerId: "seller-3",
    seller: null,
    favoritedBy: [],
    categoryId: "cat-furniture",
    category: { id: "cat-furniture", name: "Furniture", slug: "furniture" },
    isNegotiable: true,
    isAvailable: true,
    viewCount: 0,
    favoriteCount: 0,
    quantity: 2,
    originalPrice: 450,
    brand: "HomeLux",
    model: null,
    yearOfPurchase: 2023,
    hasWarranty: false,
    warrantyExpiration: null,
    reasonForSelling: "Moving to a new place",
    isUrgentSale: false,
    availableUntil: null,
    createdAt: nowIso,
    updatedAt: nowIso,
    images: [
      {
        id: "img-3",
        url: "https://i.imgur.com/p5NdI6n.jpeg",
        createdAt: nowIso,
        updatedAt: nowIso,
      },
    ],
  },
  {
    id: "prod-4",
    title: "Vintage Record Player",
    description: "Fully restored vintage record player with Bluetooth connectivity.",
    price: 185,
    condition: ProductCondition.FAIR,
    status: ProductStatus.ACTIVE,
    attributes: null,
    location: null,
    latitude: null,
    longitude: null,
    sellerId: "seller-4",
    seller: null,
    favoritedBy: [],
    categoryId: "cat-collectibles",
    category: { id: "cat-collectibles", name: "Collectibles", slug: "collectibles" },
    isNegotiable: true,
    isAvailable: true,
    viewCount: 0,
    favoriteCount: 0,
    quantity: 1,
    originalPrice: null,
    brand: "RetroSound",
    model: "RS-Classic",
    yearOfPurchase: 1978,
    hasWarranty: false,
    warrantyExpiration: null,
    reasonForSelling: "Downsizing collection",
    isUrgentSale: true,
    availableUntil: null,
    createdAt: nowIso,
    updatedAt: nowIso,
    images: [
      {
        id: "img-4",
        url: "https://i.imgur.com/9LFjwpI.jpeg",
        createdAt: nowIso,
        updatedAt: nowIso,
      },
    ],
  },
];

export const getRelatedProducts = async () => {
  return relatedProducts;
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
  });

  return response.data;
};

export const updateProduct = async (
  id: string,
  data: Partial<CreateProductPayload>,
  imageFiles: File[]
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
  const response = await axiosInstance.patch<ProductWithImages>(`/products/${id}`, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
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

export const toggleFavorite = async (id: string) => {
  const response = await axiosInstance.patch(`/products/${id}/favorite`);
  return response.data;
};

export const getUserFavorites = async (params?: ProductQuery): Promise<ProductListResponse> => {
  const response = await axiosInstance.get<ProductListResponse>("/products/favorites/my", {
    params,
  });
  return response.data;
};
