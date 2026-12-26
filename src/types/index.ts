export interface CategoryDTO {
  id: number
  name: string
  slug: string
  description: string | null
  image_url: string | null
  display_order: number
  is_active: boolean
  seo_title: string | null
  seo_description: string | null
}

export interface ProductImageDTO {
  id: number
  product_id: number
  image_url: string
  alt_text: string | null
  display_order: number
  is_primary: boolean
}

export interface ProductVariantDTO {
  id: number
  product_id: number
  name: string
  sku: string
  weight_label: string | null
  price: number
  compare_at_price: number | null
  is_default: boolean
  is_active: boolean
  stock_quantity?: number
}

export interface ProductDTO {
  id: number
  category_id: number
  category_name?: string
  category_slug?: string
  subcategory_id: number | null
  name: string
  slug: string
  sku: string
  badge_tag: string | null
  card_bg_color: string
  short_size_label: string | null
  short_description: string | null
  description: string | null
  price: number
  compare_at_price: number | null
  is_featured: boolean
  is_published: boolean
  seo_title: string | null
  seo_description: string | null
  stock_quantity: number
  reserved_quantity: number
  low_stock_threshold: number
  images: ProductImageDTO[]
  variants: ProductVariantDTO[]
}

export interface CartItemView {
  productId: number
  variantId: number | null
  slug: string
  name: string
  variantName: string | null
  sizeLabel: string | null
  price: number
  compareAtPrice: number | null
  cardBgColor: string
  imageUrl: string
  quantity: number
  stockAvailable: number
}

export interface OrderDTO {
  id: number
  order_reference: string
  tracking_token: string
  user_id: number | null
  is_guest: boolean
  customer_name: string
  customer_email: string
  customer_phone: string
  shipping_address_line1: string
  shipping_address_line2: string | null
  shipping_city: string
  shipping_state: string
  shipping_pincode: string
  shipping_country: string
  coupon_code: string | null
  subtotal: number
  discount_amount: number
  shipping_amount: number
  tax_amount: number
  grand_total: number
  currency: string
  payment_method: 'razorpay' | 'whatsapp' | 'cod'
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded' | 'partially_refunded'
  order_status: 'pending' | 'confirmed' | 'processing' | 'packed' | 'shipped' | 'delivered' | 'cancelled' | 'refunded'
  created_at: string
  updated_at: string
}

export interface SessionPayload {
  sub: number
  uuid: string
  email: string
  name: string
  type: 'customer' | 'admin'
  roleSlug?: string
  exp: number
}
