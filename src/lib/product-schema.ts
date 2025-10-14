import { z } from "zod"

export const productConditionEnum = z.enum(["new", "like_new", "good", "fair", "poor"])
export const productStatusEnum = z.enum(["active", "sold", "hidden", "pending_review", "reserved", "expired"])

export const createProductSchema = z.object({
  title: z.string().min(3, "Title must be at least 3 characters").max(100, "Title must be less than 100 characters"),
  description: z
    .string()
    .min(10, "Description must be at least 10 characters")
    .max(2000, "Description must be less than 2000 characters"),
  price: z
    .number()
    .min(0, "Price must be greater than or equal to 0")
    .multipleOf(0.01, "Price must have at most 2 decimal places"),
  condition: productConditionEnum,
  status: productStatusEnum.optional(),
  attributes: z
    .array(
      z.object({
        key: z.string().min(1, "Key is required"),
        value: z.string().min(1, "Value is required"),
      }),
    )
    .optional(),
  location: z.string().optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  categoryId: z.string().min(1, "Category is required"),
  isNegotiable: z.boolean().optional(),
  originalPrice: z
    .number()
    .min(0, "Original price must be greater than or equal to 0")
    .multipleOf(0.01, "Original price must have at most 2 decimal places")
    .optional(),
  brand: z.string().max(50, "Brand must be less than 50 characters").optional(),
  model: z.string().max(50, "Model must be less than 50 characters").optional(),
  yearOfPurchase: z
    .number()
    .min(1900, "Year must be after 1900")
    .max(new Date().getFullYear(), "Year cannot be in the future")
    .optional(),
  hasWarranty: z.boolean().optional(),
  warrantyExpiration: z.date().optional(),
  reasonForSelling: z.string().max(500, "Reason must be less than 500 characters").optional(),
  isUrgentSale: z.boolean().optional(),
  availableUntil: z.date().optional(),
  images: z.array(z.string()).min(1, "At least one image is required"),
  modelUrl: z.string().optional(),
})

export type CreateProductFormData = z.infer<typeof createProductSchema>

export const categories = [
  { id: "1", name: "Electronics", subcategories: ["Smartphones", "Laptops", "Cameras", "Audio"] },
  { id: "2", name: "Clothing", subcategories: ["Men's", "Women's", "Kids", "Accessories"] },
  { id: "3", name: "Furniture", subcategories: ["Living Room", "Bedroom", "Office", "Outdoor"] },
  { id: "4", name: "Books", subcategories: ["Fiction", "Non-Fiction", "Textbooks", "Comics"] },
  { id: "5", name: "Sports", subcategories: ["Fitness", "Outdoor", "Team Sports", "Water Sports"] },
  { id: "6", name: "Collectibles", subcategories: ["Art", "Antiques", "Coins", "Stamps"] },
]
