import { z } from "zod";

export const productConditionEnum = z.enum(["new", "like_new", "good", "fair", "poor"]);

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
      .number({ invalid_type_error: "Price is required" })
      .min(0, "Price must be greater than or equal to 0")
      .multipleOf(0.01, "Price must have at most 2 decimal places"),
    originalPrice: z
      .number()
      .min(0, "Original price must be greater than or equal to 0")
      .multipleOf(0.01, "Original price must have at most 2 decimal places")
      .nullish(),
    condition: productConditionEnum,
    categoryId: z.string().min(1, "Category is required"),
    location: z.string().optional(),
    brand: z.string().max(50, "Brand must be less than 50 characters").optional(),
    // The specs list; saved as a key → value object
    attributes: z
      .array(
        z.object({
          key: z.string().min(1, "Name is required"),
          value: z.string().min(1, "Value is required"),
        })
      )
      .optional(),
    // Off means one item; the quantity input only shows when it's on
    hasMoreThanOne: z.boolean(),
    quantity: z
      .number({ invalid_type_error: "Quantity is required" })
      .min(1, "Quantity must be at least 1")
      .int("Quantity must be a whole number")
      .default(1),
    // Previews of new files to upload
    images: z.array(z.string()),
    // Photos the listing already has and the seller kept (edit mode only)
    existingImageCount: z.number().int().min(0).optional(),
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
