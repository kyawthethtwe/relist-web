import axiosInstance from "@/services/axios.config"
import { ProductCondition, ProductListResponse, ProductStatus, ProductWithImages } from "@/types/IProduct"


export const getProducts = async ()  => {
    const response = await axiosInstance.get<ProductListResponse | ProductWithImages[]>(`/products`)
    const data = response.data
    const products = Array.isArray(data) ? data : data.products
    return products.map((product) => ({
      ...product,
      images: "images" in product ? product.images ?? [] : [],
    })) as ProductWithImages[]
  }
  
export const getSingleProduct = async (id: string) => {
    const response = await axiosInstance.get<ProductWithImages>(`/products/${id}`)
    const product = response.data
    return {
      ...product,
      images: product.images ?? [],
    } satisfies ProductWithImages
}

const nowIso = new Date().toISOString()

const relatedProducts: ProductWithImages[] = [
  {
    id: "prod-1",
    title: "Classic Red Jogger Sweatpants",
    description: "Experience ultimate comfort with our red jogger sweatpants, perfect for both workout sessions and lounging at home.",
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
    description: "Stylish and comfortable armchair crafted with premium fabric and solid wood legs.",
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
]

export const getRelatedProducts = async () => {
    return relatedProducts
}