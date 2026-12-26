import type { RowDataPacket } from 'mysql2/promise'
import { executeSql, queryRows } from '@/lib/db/query'

export async function listInventoryItems() {
  return queryRows<RowDataPacket[]>(
    `SELECT i.id, i.product_id, i.variant_id, i.stock_quantity, i.reserved_quantity,
            i.low_stock_threshold, i.allow_backorder, i.updated_at,
            p.name AS product_name, p.sku AS product_sku, p.slug AS product_slug, p.is_published,
            v.name AS variant_name
     FROM inventory i
     JOIN products p ON p.id = i.product_id
     LEFT JOIN product_variants v ON v.id = i.variant_id
     ORDER BY (i.stock_quantity <= i.low_stock_threshold) DESC, i.stock_quantity ASC`
  )
}

export async function updateInventoryStock(
  inventoryId: number,
  stockQuantity: number,
  lowStockThreshold: number
) {
  await executeSql(
    'UPDATE inventory SET stock_quantity = ?, low_stock_threshold = ? WHERE id = ?',
    [Math.max(0, stockQuantity), Math.max(0, lowStockThreshold), inventoryId]
  )
}
