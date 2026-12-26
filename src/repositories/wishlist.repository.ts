import type { RowDataPacket } from 'mysql2/promise'
import { executeSql, queryOne, queryRows } from '@/lib/db/query'

export async function getOrCreateWishlistId(userId: number | null, guestToken: string | null): Promise<number> {
  if (userId) {
    const row = await queryOne<RowDataPacket & { id: number }>(
      'SELECT id FROM wishlists WHERE user_id = ? LIMIT 1',
      [userId]
    )
    if (row) return row.id
    const res = await executeSql('INSERT INTO wishlists (user_id) VALUES (?)', [userId])
    return res.insertId
  }
  if (guestToken) {
    const row = await queryOne<RowDataPacket & { id: number }>(
      'SELECT id FROM wishlists WHERE guest_token = ? LIMIT 1',
      [guestToken]
    )
    if (row) return row.id
    const res = await executeSql('INSERT INTO wishlists (guest_token) VALUES (?)', [guestToken])
    return res.insertId
  }
  throw new Error('Either userId or guestToken is required')
}

export async function getWishlistProducts(wishlistId: number) {
  return queryRows<RowDataPacket[]>(
    `SELECT p.id, p.slug, p.name, p.badge_tag, p.card_bg_color, p.short_size_label, p.price, p.compare_at_price,
            COALESCE((SELECT image_url FROM product_images WHERE product_id = p.id ORDER BY is_primary DESC, display_order ASC LIMIT 1), '/images/jar.webp') AS image_url
     FROM wishlist_items wi
     JOIN products p ON p.id = wi.product_id
     WHERE wi.wishlist_id = ? AND p.is_published = 1
     ORDER BY wi.created_at DESC`,
    [wishlistId]
  )
}

export async function toggleWishlistItem(wishlistId: number, productId: number): Promise<boolean> {
  const existing = await queryOne<RowDataPacket & { id: number }>(
    'SELECT id FROM wishlist_items WHERE wishlist_id = ? AND product_id = ? LIMIT 1',
    [wishlistId, productId]
  )
  if (existing) {
    await executeSql('DELETE FROM wishlist_items WHERE id = ?', [existing.id])
    return false
  }
  await executeSql('INSERT INTO wishlist_items (wishlist_id, product_id) VALUES (?, ?)', [
    wishlistId,
    productId,
  ])
  return true
}
