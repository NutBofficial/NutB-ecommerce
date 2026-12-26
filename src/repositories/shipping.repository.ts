import type { RowDataPacket } from 'mysql2/promise'
import { executeSql, queryOne, queryRows } from '@/lib/db/query'

export interface ShippingMethodRow extends RowDataPacket {
  id: number
  zone_id: number | null
  name: string
  code: string
  description: string | null
  flat_rate: number
  free_shipping_threshold: number | null
  estimated_days: string
  is_active: number
}

export async function getActiveShippingMethod(): Promise<ShippingMethodRow | null> {
  return queryOne<ShippingMethodRow>(
    'SELECT * FROM shipping_methods WHERE is_active = 1 ORDER BY id ASC LIMIT 1'
  )
}

export async function calculateShippingFee(subtotalAfterDiscount: number): Promise<{
  methodId: number | null
  shippingAmount: number
}> {
  const method = await getActiveShippingMethod()
  if (!method) {
    return {
      methodId: null,
      shippingAmount: subtotalAfterDiscount >= 699 || subtotalAfterDiscount === 0 ? 0 : 49,
    }
  }
  const threshold = method.free_shipping_threshold != null ? Number(method.free_shipping_threshold) : 699
  const fee = subtotalAfterDiscount >= threshold || subtotalAfterDiscount === 0 ? 0 : Number(method.flat_rate)
  return { methodId: method.id, shippingAmount: fee }
}

export async function listShippingMethodsForAdmin() {
  return queryRows<ShippingMethodRow[]>('SELECT * FROM shipping_methods ORDER BY id ASC')
}

export async function updateShippingMethod(
  id: number,
  input: { flat_rate: number; free_shipping_threshold: number | null; estimated_days: string; is_active: boolean }
) {
  await executeSql(
    'UPDATE shipping_methods SET flat_rate = ?, free_shipping_threshold = ?, estimated_days = ?, is_active = ? WHERE id = ?',
    [input.flat_rate, input.free_shipping_threshold, input.estimated_days, input.is_active ? 1 : 0, id]
  )
}
