export interface Category {
  id: string
  name: string
  slug?: string
  description?: string | null
  createdAt?: string
  updatedAt?: string
}

export interface Image {
    id: string
    url: string
    altText?: string | null
    createdAt?: string
    updatedAt?: string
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
    PENDING_REVIEW = "pending_review",
    RESERVED = "reserved",
    EXPIRED = "expired",
}

export interface SellerSummary {
    id: string
    name?: string | null
    email?: string | null
    avatarUrl?: string | null
    rating?: number | null
}

export interface ProductFavorite {
    id: string
    userId: string
    productId: string
    createdAt: string
}

export interface Product {
    id: string
    title: string
    description: string
    price: number
    condition: ProductCondition
    status: ProductStatus
    attributes?: Record<string, unknown> | null
    location?: string | null
    latitude?: number | null
    longitude?: number | null
    sellerId: string
    seller?: SellerSummary | null
    favoritedBy?: ProductFavorite[]
    categoryId: string
    category?: Category | null
    isNegotiable: boolean
    isAvailable: boolean
    viewCount: number
    favoriteCount: number
    quantity: number
    originalPrice?: number | null
    brand?: string | null
    model?: string | null
    yearOfPurchase?: number | null
    hasWarranty: boolean
    warrantyExpiration?: string | null
    reasonForSelling?: string | null
    isUrgentSale: boolean
    availableUntil?: string | null
    createdAt: string
    updatedAt: string
    isFavorited?: boolean
}

export interface ProductWithImages extends Product {
    images?: Image[]
}

export interface ProductListResponse {
    products: (Product | ProductWithImages)[]
    total: number
    page: number
    totalPages: number
}

