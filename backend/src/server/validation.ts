import { z } from "zod";
import { guardMarketplace, type Marketplace } from "@/lib/marketplaces";

const imageSchema = z
  .string()
  .trim()
  .min(4)
  .refine((value) => /^https?:\/\//i.test(value) || /^data:image\/(png|jpe?g|webp|gif);/i.test(value), {
    message: "Each image must be a URL or an uploaded image file.",
  });

const imagesSchema = z.array(imageSchema).max(6, { message: "Up to 6 images are allowed." });

const priceSchema = z.coerce
  .number({ invalid_type_error: "Price must be a number." })
  .min(0, { message: "Price cannot be negative." })
  .max(10_000_000, { message: "Price looks unrealistic." });

export const registerSchema = z.object({
  name: z.string().trim().min(2, { message: "Enter your full name." }).max(120),
  email: z.string().trim().toLowerCase().email({ message: "Enter a valid email address." }),
  password: z
    .string()
    .min(8, { message: "Password must be at least 8 characters." })
    .max(120)
    .regex(/[A-Za-z]/, "Password must contain a letter.")
    .regex(/[0-9]/, "Password must contain a number."),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  city: z.string().trim().max(120).optional().or(z.literal("")),
  businessName: z.string().trim().max(160).optional().or(z.literal("")),
  accountType: z.enum(["customer", "seller"]).default("customer"),
});

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email({ message: "Enter a valid email address." }),
  password: z.string().min(1, { message: "Enter your password." }),
});

export const productSchema = z.object({
  name: z.string().trim().min(3, { message: "Product name is required." }).max(160),
  description: z.string().trim().min(20, { message: "Describe the product in at least 20 characters." }),
  images: imagesSchema,
  price: priceSchema,
  subcategoryId: z.string().uuid({ message: "Choose a product category." }),
  brand: z.string().trim().max(120).optional().or(z.literal("")),
  condition: z.enum(["new", "like_new", "refurbished", "used"]),
  stock: z.coerce.number().int().min(0).max(100000).default(1),
  location: z.string().trim().min(2, { message: "Location is required." }).max(160),
  deliveryOptions: z.array(z.enum(["pickup", "local", "nationwide", "meetup"])).min(1, {
    message: "Select at least one delivery option.",
  }),
});

export const foodSchema = z.object({
  name: z.string().trim().min(3, { message: "Food name is required." }).max(160),
  description: z.string().trim().min(20, { message: "Describe the dish in at least 20 characters." }),
  images: imagesSchema,
  price: priceSchema,
  subcategoryId: z.string().uuid({ message: "Choose a food category." }),
  ingredients: z.string().trim().max(600).optional().or(z.literal("")),
  prepTimeMinutes: z.coerce.number().int().min(1).max(600).default(20),
  availability: z.enum(["available", "pre_order", "sold_out"]),
  shopName: z.string().trim().min(2, { message: "Restaurant or shop name is required." }).max(160),
  location: z.string().trim().min(2, { message: "Location is required." }).max(160),
  deliveryOptions: z.array(z.enum(["delivery", "pickup", "dine_in", "catering"])).min(1, {
    message: "Select at least one delivery option.",
  }),
  isVeg: z.coerce.boolean().default(false),
});

export const serviceSchema = z.object({
  title: z.string().trim().min(3, { message: "Service title is required." }).max(160),
  description: z.string().trim().min(20, { message: "Describe the service in at least 20 characters." }),
  providerName: z.string().trim().min(2, { message: "Provider name is required." }).max(160),
  subcategoryId: z.string().uuid({ message: "Choose a service category." }),
  portfolio: imagesSchema,
  price: priceSchema,
  pricingType: z.enum(["fixed", "hourly", "starting_at", "custom_quote"]),
  location: z.string().trim().min(2, { message: "Location is required." }).max(160),
  availability: z.string().trim().min(2, { message: "Availability is required." }).max(160),
  experienceYears: z.coerce.number().int().min(0).max(60).default(1),
  contactPhone: z
    .string()
    .trim()
    .min(6, { message: "A contact number is required." })
    .max(40),
  contactEmail: z.string().trim().email().max(190).optional().or(z.literal("")),
  bookingDetails: z.string().trim().max(600).optional().or(z.literal("")),
  deliveryOptions: z.array(z.enum(["onsite", "remote", "studio", "both"])).min(1, {
    message: "Select how the service is delivered.",
  }),
});

export const reviewSchema = z.object({
  marketplace: z.enum(["products", "food", "services"]),
  listingId: z.string().uuid(),
  rating: z.coerce.number().int().min(1).max(5),
  comment: z.string().trim().min(4, { message: "Write at least a few words." }).max(800),
});

export const orderSchema = z.object({
  marketplace: z.enum(["products", "food", "services"]),
  listingId: z.string().uuid(),
  quantity: z.coerce.number().int().min(1).max(500).default(1),
  deliveryOption: z.string().trim().max(60).optional().or(z.literal("")),
  contactName: z.string().trim().min(2, { message: "Contact name is required." }).max(120),
  contactPhone: z.string().trim().min(6, { message: "Contact number is required." }).max(40),
  address: z.string().trim().max(500).optional().or(z.literal("")),
  scheduledAt: z.string().trim().optional().or(z.literal("")),
  notes: z.string().trim().max(600).optional().or(z.literal("")),
});

export const subcategorySchema = z.object({
  marketplace: z.enum(["products", "food", "services"]),
  name: z.string().trim().min(2, { message: "Subcategory name is required." }).max(120),
  description: z.string().trim().max(400).optional().or(z.literal("")),
  sortOrder: z.coerce.number().int().min(0).max(999).default(0),
  isActive: z.coerce.boolean().default(true),
});

const LISTING_SCHEMAS = {
  products: productSchema,
  food: foodSchema,
  services: serviceSchema,
} as const;

export type ListingDraft =
  | z.infer<typeof productSchema>
  | z.infer<typeof foodSchema>
  | z.infer<typeof serviceSchema>;

export type ParseSuccess<T> = { ok: true; data: T };
export type ParseFailure = {
  ok: false;
  status: number;
  message: string;
  code: "VALIDATION_ERROR" | "CATEGORY_MISMATCH";
  fields?: Record<string, string>;
  suggestedMarketplace?: Marketplace;
};

export function parseListingPayload<T extends Marketplace>(
  marketplace: T,
  body: unknown,
): ParseSuccess<z.infer<(typeof LISTING_SCHEMAS)[T]>> | ParseFailure {
  const raw = (body ?? {}) as Record<string, unknown>;
  const rawText = [
    raw.name,
    raw.title,
    raw.description,
    raw.brand,
    raw.shopName,
    raw.providerName,
    raw.ingredients,
    raw.bookingDetails,
    raw.availability,
  ].filter((value): value is string => typeof value === "string");

  const guardFirst = guardMarketplace(marketplace, rawText);
  if (!guardFirst.ok) {
    return {
      ok: false,
      status: 422,
      code: "CATEGORY_MISMATCH",
      message: guardFirst.message,
      suggestedMarketplace: guardFirst.suggestedMarketplace,
    };
  }

  const schema = LISTING_SCHEMAS[marketplace];
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0] ?? "form");
      if (!fields[key]) fields[key] = issue.message;
    }
    return {
      ok: false,
      status: 422,
      code: "VALIDATION_ERROR",
      message: parsed.error.issues[0]?.message ?? "Please fix the highlighted fields.",
      fields,
    };
  }

  return { ok: true, data: parsed.data as z.infer<(typeof LISTING_SCHEMAS)[T]> };
}

export function flattenZodError(error: z.ZodError): Record<string, string> {
  const fields: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = String(issue.path[0] ?? "form");
    if (!fields[key]) fields[key] = issue.message;
  }
  return fields;
}
