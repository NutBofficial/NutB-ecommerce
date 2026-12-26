import type { RowDataPacket } from 'mysql2/promise'
import { executeSql, queryOne, queryRows } from '@/lib/db/query'

export async function getOrCreateCartId(userId: number | null, guestToken: string | null): Promise<number> {
  if (userId) {
    const existing = await queryOne<RowDataPacket & { id: number }>(
      'SELECT id FROM carts WHERE user_id = ? LIMIT 1',
      [userId]
    )
    if (existing) return existing.id
    const res = await executeSql('INSERT INTO carts (user_id) VALUES (?)', [userId])
    return res.insertId
  }

  if (guestToken) {
    const existing = await queryOne<RowDataPacket & { id: number }>(
      'SELECT id FROM carts WHERE guest_token = ? LIMIT 1',
      [guestToken]
    )
    if (existing) return existing.id
    const res = await executeSql('INSERT INTO carts (guest_token) VALUES (?)', [guestToken])
    return res.insertId
  }

  throw new Error('Either userId or guestToken is required')
}

export async function getCartItems(cartId: number) {
  return queryRows<RowDataPacket[]>(
    `SELECT ci.id, ci.product_id, ci.variant_id, ci.quantity,
            p.slug, p.name, p.card_bg_color, p.short_size_label, p.price, p.compare_at_price,
            COALESCE(v.name, p.short_size_label) AS variant_name,
            COALESCE(v.price, p.price) AS unit_price,
            COALESCE((SELECT image_url FROM product_images WHERE product_id = p.id ORDER BY is_primary DESC, display_order ASC LIMIT 1), '/images/jar.webp') AS image_url
     FROM cart_items ci
     JOIN products p ON p.id = ci.product_id
     LEFT JOIN product_variants v ON v.id = ci.variant_id
     WHERE ci.cart_id = ? AND p.is_published = 1`,
    [cartId]
  )
}

export async function upsertCartItem(cartId: number, productId: number, variantId: number | null, quantity: number) {
  if (quantity <= 0) {
    await executeSql(
      'DELETE FROM cart_items WHERE cart_id = ? AND product_id = ? AND (variant_id = ? OR (? IS NULL AND variant_id IS NULL))',
      [cartId, productId, variantId, variantId]
    )
    return
  }

  const existing = await queryOne<RowDataPacket & { id: number }>(
    'SELECT id FROM cart_items WHERE cart_id = ? AND product_id = ? AND (variant_id = ? OR (? IS NULL AND variant_id IS NULL)) LIMIT 1',
    [cartId, productId, variantId, variantId]
  )

  if (existing) {
    await executeSql('UPDATE cart_items SET quantity = ? WHERE id = ?', [quantity, existing.id])
  } else {
    await executeSql(
      'INSERT INTO cart_items (cart_id, product_id, variant_id, quantity) VALUES (?, ?, ?, ?)',
      [cartId, productId, variantId, quantity]
    )
  }
}

export async function clearCart(cartId: number) {
  await executeSql('DELETE FROM cart_items WHERE cart_id = ?', [cartId])
}
