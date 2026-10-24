import { z } from "zod";

/**
 * Every order ships with Relist Delivery, so the address is always required.
 * Lengths are checked on trimmed values, and the trimmed values are what the
 * order is placed with.
 */
export const checkoutFormSchema = z.object({
  email: z.string().email("Invalid email address"),
  firstName: z.string().min(2, "First name is too short"),
  lastName: z.string().min(2, "Last name is too short"),
  phone: z.string().regex(/^\+?[0-9]\d{1,14}$/, "Invalid phone number"),
  address: z.string().trim().min(5, "Address is too short"),
  city: z.string().trim().min(2, "City is too short"),
  state: z.string().trim().min(2, "State is too short"),
  // Postcodes worldwide: 3–10 letters, digits, spaces or hyphens (Thai ones
  // are five digits; UK ones look like "SW1A 1AA"). The US-only pattern
  // rejected most countries.
  zipCode: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9][A-Za-z0-9 -]{1,8}[A-Za-z0-9]$/, "Invalid postcode"),
  country: z.string().trim().min(2, "Country is too short"),
});

export type CheckoutFormData = z.infer<typeof checkoutFormSchema>;
