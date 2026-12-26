import type { RowDataPacket } from 'mysql2/promise'
import { executeSql, queryOne, queryRows } from '@/lib/db/query'

export interface CouponRow extends RowDataPacket {
  id: number
  code: string
  description: string | null
  discount_type: 'percentage' | 'fixed'
  discount_value: number
  min_order_amount: number
  max_discount_amount: number | null
  usage_limit: number | null
  used_count: number
  per_user_limit: number
  starts_at: string | null
  expires_at: string | null
  is_active: number
}

export async function validateCouponForSubtotal(code: string, subtotal: number) {
  const coupon = await queryOne<CouponRow>(
    `SELECT * FROM coupons
     WHERE code = ? AND is_active = 1
       AND (starts_at IS NULL OR starts_at <= NOW())
       AND (expires_at IS NULL OR expires_at >= NOW())
     LIMIT 1`,
    [code.trim().toUpperCase()]
  )

  if (!coupon) {
    return { valid: false as const, error: 'Invalid or expired coupon code.' }
  }
  if (coupon.usage_limit != null && coupon.used_count >= coupon.usage_limit) {
    return { valid: false as const, error: 'This coupon has reached its usage limit.' }
  }
  if (subtotal < Number(coupon.min_order_amount)) {
    return {
      valid: false as const,
      error: `Minimum order of ₹${Number(coupon.min_order_amount)} required for ${coupon.code}.`,
    }
  }

  let discount =
    coupon.discount_type === 'percentage'
      ? (subtotal * Number(coupon.discount_value)) / 100
      : Number(coupon.discount_value)

  if (coupon.max_discount_amount != null) {
    discount = Math.min(discount, Number(coupon.max_discount_amount))
  }
  discount = Math.min(subtotal, Math.round(discount * 100) / 100)

  return { valid: true as const, coupon, discount }
}

export async function listCouponsForAdmin() {
  return queryRows<CouponRow[]>('SELECT * FROM coupons ORDER BY id DESC')
}

export async function createCoupon(input: {
  code: string
  description?: string | null
  discount_type: 'percentage' | 'fixed'
  discount_value: number
  min_order_amount: number
  max_discount_amount?: number | null
  usage_limit?: number | null
  expires_at?: string | null
  is_active: boolean
}) {
  const res = await executeSql(
    `INSERT INTO coupons (code, description, discount_type, discount_value, min_order_amount, max_discount_amount, usage_limit, expires_at, is_active)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      input.code.trim().toUpperCase(),
      input.description ?? null,
      input.discount_type,
      input.discount_value,
      input.min_order_amount,
      input.max_discount_amount ?? null,
      input.usage_limit ?? null,
      input.expires_at ?? null,
      input.is_active ? 1 : 0,
    ]
  )
  return res.insertId
}

export async function toggleCouponStatus(id: number, isActive: boolean) {
  await executeSql('UPDATE coupons SET is_active = ? WHERE id = ?', [isActive ? 1 : 0, id])
}

export async function deleteCoupon(id: number) {
  await executeSql('DELETE FROM coupons WHERE id = ?', [id])
}
