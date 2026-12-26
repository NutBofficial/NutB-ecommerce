import { z } from 'zod'

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters').max(120),
    email: z.string().trim().email('Valid email is required').max(191),
    phone: z.string().trim().min(8, 'Valid phone number is required').max(20),
    password: z.string().min(8, 'Password must be at least 8 characters').max(100),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

export const loginSchema = z.object({
  email: z.string().trim().email('Valid email is required'),
  password: z.string().min(1, 'Password is required'),
})

export const forgotPasswordSchema = z.object({
  email: z.string().trim().email('Valid email is required'),
})

export const resetPasswordSchema = z
  .object({
    token: z.string().min(16, 'Invalid reset token'),
    password: z.string().min(8, 'Password must be at least 8 characters').max(100),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  })

export const addressSchema = z.object({
  label: z.string().trim().min(1).max(60).default('Home'),
  full_name: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(8).max(20),
  address_line1: z.string().trim().min(4).max(255),
  address_line2: z.string().trim().max(255).optional().nullable(),
  landmark: z.string().trim().max(160).optional().nullable(),
  city: z.string().trim().min(2).max(100),
  state: z.string().trim().min(2).max(100),
  pincode: z.string().trim().min(4).max(20),
  country: z.string().trim().min(2).max(80).default('India'),
  is_default: z.boolean().optional().default(false),
})

export const checkoutItemSchema = z.object({
  productId: z.number().int().positive(),
  variantId: z.number().int().positive().nullable().optional(),
  quantity: z.number().int().min(1).max(99),
})

export const checkoutSchema = z.object({
  customerName: z.string().trim().min(2, 'Full name is required').max(120),
  customerEmail: z.string().trim().email('Valid email is required').max(191),
  customerPhone: z.string().trim().min(8, 'Valid phone number is required').max(20),
  addressLine1: z.string().trim().min(4, 'Delivery address is required').max(255),
  addressLine2: z.string().trim().max(255).optional().nullable(),
  city: z.string().trim().min(2, 'City is required').max(100),
  state: z.string().trim().min(2, 'State is required').max(100),
  pincode: z.string().trim().min(4, 'Pincode is required').max(20),
  country: z.string().trim().default('India'),
  couponCode: z.string().trim().max(50).optional().nullable(),
  paymentMethod: z.enum(['razorpay', 'whatsapp']),
  notes: z.string().trim().max(500).optional().nullable(),
  items: z.array(checkoutItemSchema).min(1, 'Your bag is empty'),
})

export const adminProductSchema = z.object({
  category_id: z.number().int().positive(),
  name: z.string().trim().min(2).max(180),
  slug: z.string().trim().min(2).max(200),
  sku: z.string().trim().min(2).max(80),
  badge_tag: z.string().trim().max(60).optional().nullable(),
  card_bg_color: z.string().trim().max(30).default('#ffe8a6'),
  short_size_label: z.string().trim().max(80).optional().nullable(),
  short_description: z.string().trim().max(400).optional().nullable(),
  description: z.string().trim().optional().nullable(),
  price: z.number().nonnegative(),
  compare_at_price: z.number().nonnegative().optional().nullable(),
  is_featured: z.boolean().default(false),
  is_published: z.boolean().default(true),
  seo_title: z.string().trim().max(180).optional().nullable(),
  seo_description: z.string().trim().max(320).optional().nullable(),
  stock_quantity: z.number().int().min(0).default(0),
  low_stock_threshold: z.number().int().min(0).default(10),
  image_url: z.string().trim().max(500).optional().nullable(),
})
