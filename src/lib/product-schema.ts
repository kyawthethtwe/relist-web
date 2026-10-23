import { z } from "zod";

export const productConditionEnum = z.enum(["new", "like_new", "good", "fair", "poor"]);
export const productStatusEnum = z.enum([
  "active",
  "sold",
  "hidden",
  "pending_review",
  "reserved",
  "expired",
]);

export const createProductSchema = z
  .object({
    title: z
      .string()
      .min(3, "Title must be at least 3 characters")
      .max(100, "Title must be less than 100 characters"),
    description: z
      .string()
      .min(10, "Description must be at least 10 characters")
      .max(2000, "Description must be less than 2000 characters"),
    price: z
      .number()
      .min(0, "Price must be greater than or equal to 0")
      .multipleOf(0.01, "Price must have at most 2 decimal places"),
    quantity: z
      .number()
      .min(1, "Quantity must be at least 1")
      .int("Quantity must be a whole number")
      .default(1),
    condition: productConditionEnum,
    status: productStatusEnum.optional(),
    attributes: z
      .array(
        z.object({
          key: z.string().min(1, "Key is required"),
          value: z.string().min(1, "Value is required"),
        })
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
    // Previews of new files to upload
    images: z.array(z.string()),
    // Photos the listing already has and the seller kept (edit mode only)
    existingImageCount: z.number().int().min(0).optional(),
    modelUrl: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    // Editing must not force a re-upload: kept photos count too
    if (data.images.length + (data.existingImageCount ?? 0) < 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["images"],
        message: "At least one image is required",
      });
    }
  });

export type CreateProductFormData = z.infer<typeof createProductSchema>;
