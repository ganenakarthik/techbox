import { z } from "zod";

/**
 * Indian Mobile Phone Regex: Supports +91, 91, 0, or 10-digit formats starting with 6, 7, 8, or 9
 */
export const indianPhoneRegex = /^(?:(?:\+|0{0,2})91(\s*[\-]\s*)?|[0]?)?[6789]\d{9}$/;

/**
 * User Registration Schema
 */
export const SignupSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, "Name must be at least 2 characters")
    .max(100, "Name cannot exceed 100 characters"),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .email("Please provide a valid email address")
    .max(255, "Email is too long"),
  phone: z
    .string()
    .trim()
    .regex(indianPhoneRegex, "Please enter a valid 10-digit Indian mobile number")
    .optional()
    .or(z.literal("")),
  password: z
    .string()
    .min(8, "Password must be at least 8 characters long")
    .max(128, "Password cannot exceed 128 characters")
    .regex(/[A-Za-z]/, "Password must contain at least one letter")
    .regex(/[0-9]/, "Password must contain at least one digit"),
  gstin: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/, "Invalid GSTIN format")
    .optional()
    .or(z.literal("")),
});

export type SignupInput = z.infer<typeof SignupSchema>;

/**
 * User Authentication Schema
 */
export const LoginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(3, "Identifier must be provided")
    .max(255, "Identifier is too long"),
  password: z
    .string()
    .min(1, "Password is required")
    .max(128, "Password is too long"),
});

export type LoginInput = z.infer<typeof LoginSchema>;

/**
 * Address Schema
 */
export const AddressSchema = z.object({
  name: z.string().trim().min(2).max(100),
  phone: z.string().trim().regex(indianPhoneRegex, "Valid mobile number required"),
  street: z.string().trim().min(5, "Address must be detailed (min 5 characters)").max(500),
  city: z.string().trim().min(2).max(100),
  state: z.string().trim().min(2).max(100),
  pincode: z.string().trim().regex(/^\d{6}$/, "Pincode must be exactly 6 digits"),
  isDefault: z.boolean().optional(),
});

export type AddressInput = z.infer<typeof AddressSchema>;

/**
 * Order Creation Schema
 */
export const OrderCreateSchema = z.object({
  customerName: z.string().trim().min(2, "Customer name required").max(100),
  email: z.string().trim().toLowerCase().email("Valid email required"),
  phone: z.string().trim().regex(indianPhoneRegex, "Valid 10-digit phone number required").optional().or(z.literal("")),
  address: z.string().trim().min(5, "Delivery address required"),
  shippingAddress: AddressSchema.optional(),
  billingAddress: AddressSchema.optional(),
  items: z
    .array(
      z.object({
        id: z.string().min(1, "Item ID is required"),
        quantity: z.number().int().min(1, "Quantity must be at least 1").max(1000, "Max quantity per item is 1000"),
        quoteSignature: z.string().optional(),
        quotePayload: z.any().optional(),
      })
    )
    .min(1, "Cart cannot be empty"),
  paymentMethod: z.enum(["UPI_MANUAL", "RAZORPAY", "CASHFREE", "COD"]).default("UPI_MANUAL"),
  utrNumber: z.string().trim().min(4, "Payment reference / UTR is required").max(64),
  couponCode: z.string().trim().toUpperCase().max(32).optional(),
});

export type OrderCreateInput = z.infer<typeof OrderCreateSchema>;

const booleanQueryParam = z.preprocess((val) => {
  if (val === true || val === "true" || val === "1") return true;
  if (val === false || val === "false" || val === "0") return false;
  return undefined;
}, z.boolean().optional());

/**
 * Product Query Filter Schema
 */
export const ProductFilterSchema = z.object({
  category: z.string().trim().max(120).optional(),
  brand: z.string().trim().max(1000).optional(),
  query: z.string().trim().max(200).optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  inStockOnly: booleanQueryParam,
  minRating: z.coerce.number().min(0).max(5).optional(),
  sort: z.enum(["price_asc", "price_desc", "price-asc", "price-desc", "rating", "newest", "popular"]).optional().default("popular"),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(48),
});

export type ProductFilterInput = z.infer<typeof ProductFilterSchema>;

/**
 * Customer Product Review Schemas
 */
export const ReviewCreateSchema = z.object({
  rating: z
    .number({ message: "Please select a star rating between 1 and 5" })
    .int("Rating must be a whole number between 1 and 5")
    .min(1, "Please select a rating of at least 1 star")
    .max(5, "Rating cannot exceed 5 stars"),
  title: z
    .string()
    .trim()
    .max(120, "Review headline cannot exceed 120 characters")
    .optional()
    .default(""),
  comment: z
    .string()
    .trim()
    .min(10, "Please write at least 10 characters in your review")
    .max(2000, "Review cannot exceed 2000 characters"),
});

export const ReviewUpdateSchema = ReviewCreateSchema;

export type ReviewCreateInput = z.infer<typeof ReviewCreateSchema>;
export type ReviewUpdateInput = z.infer<typeof ReviewUpdateSchema>;
