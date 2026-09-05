import { z } from "zod";

/**
 * The checkout design offers two fulfilment routes, and the address block only
 * appears for shipping — so the address fields are optional at the type level
 * and required by `superRefine` only when the buyer chose to have it shipped.
 */
export const checkoutFormSchema = z
  .object({
    fulfilment: z.enum(["ship", "pickup"]),
    email: z.string().email("Invalid email address"),
    firstName: z.string().min(2, "First name is too short"),
    lastName: z.string().min(2, "Last name is too short"),
    phone: z.string().regex(/^\+?[0-9]\d{1,14}$/, "Invalid phone number"),
    address: z.string().optional(),
    city: z.string().optional(),
    state: z.string().optional(),
    zipCode: z.string().optional(),
    country: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.fulfilment !== "ship") return;

    const required: Array<[keyof typeof data, number, string]> = [
      ["address", 5, "Address is too short"],
      ["city", 2, "City is too short"],
      ["state", 2, "State is too short"],
      ["country", 2, "Country is too short"],
    ];

    for (const [field, min, message] of required) {
      const value = (data[field] as string | undefined)?.trim() ?? "";
      if (value.length < min) {
        ctx.addIssue({ code: z.ZodIssueCode.custom, path: [field], message });
      }
    }

    if (!/^\d{5}(-\d{4})?$/.test(data.zipCode?.trim() ?? "")) {
      ctx.addIssue({ code: z.ZodIssueCode.custom, path: ["zipCode"], message: "Invalid ZIP code" });
    }
  });

export type CheckoutFormData = z.infer<typeof checkoutFormSchema>;
