import crypto from 'node:crypto'
import type { RowDataPacket } from 'mysql2/promise'
import { executeSql, queryOne, queryRows } from './pool'

// --- user.repository.ts ---
export interface UserRow extends RowDataPacket {
  id: number
  uuid: string
  name: string
  email: string
  phone: string | null
  password_hash: string
  is_email_verified: number
  is_active: number
  last_login_at: string | null
  created_at: string
  updated_at: string
}

export interface UserAddressRow extends RowDataPacket {
  id: number
  user_id: number
  label: string
  full_name: string
  phone: string
  address_line1: string
  address_line2: string | null
  landmark: string | null
  city: string
  state: string
  pincode: string
  country: string
  is_default: number
}

export async function findUserByEmail(email: string): Promise<UserRow | null> {
  return queryOne<UserRow>('SELECT * FROM users WHERE email = ? LIMIT 1', [email.toLowerCase()])
}

export async function findUserById(id: number): Promise<UserRow | null> {
  return queryOne<UserRow>('SELECT * FROM users WHERE id = ? LIMIT 1', [id])
}

export async function createUser(input: {
  name: string
  email: string
  phone: string
  passwordHash: string
}): Promise<number> {
  const result = await executeSql(
    'INSERT INTO users (uuid, name, email, phone, password_hash) VALUES (?, ?, ?, ?, ?)',
    [crypto.randomUUID(), input.name, input.email.toLowerCase(), input.phone, input.passwordHash]
  )
  return result.insertId
}

export async function updateUserProfile(userId: number, input: { name: string; phone: string }) {
  await executeSql('UPDATE users SET name = ?, phone = ? WHERE id = ?', [
    input.name,
    input.phone,
    userId,
  ])
}

export async function updateUserPassword(userId: number, passwordHash: string) {
  await executeSql('UPDATE users SET password_hash = ? WHERE id = ?', [passwordHash, userId])
}

export async function touchUserLastLogin(userId: number) {
  await executeSql('UPDATE users SET last_login_at = NOW() WHERE id = ?', [userId])
}

export async function createPasswordResetToken(userId: number, tokenHash: string, expiresAt: Date) {
  await executeSql(
    'INSERT INTO password_reset_tokens (user_id, token_hash, expires_at) VALUES (?, ?, ?)',
    [userId, tokenHash, expiresAt]
  )
}

export async function findValidPasswordResetToken(tokenHash: string) {
  return queryOne<RowDataPacket & { id: number; user_id: number }>(
    `SELECT id, user_id FROM password_reset_tokens
     WHERE token_hash = ? AND consumed_at IS NULL AND expires_at > NOW()
     LIMIT 1`,
    [tokenHash]
  )
}

export async function consumePasswordResetToken(id: number) {
  await executeSql('UPDATE password_reset_tokens SET consumed_at = NOW() WHERE id = ?', [id])
}

export async function getUserAddresses(userId: number): Promise<UserAddressRow[]> {
  return queryRows<UserAddressRow[]>(
    'SELECT * FROM user_addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC',
    [userId]
  )
}

export async function createUserAddress(
  userId: number,
  input: {
    label: string
    full_name: string
    phone: string
    address_line1: string
    address_line2?: string | null
    landmark?: string | null
    city: string
    state: string
    pincode: string
    country: string
    is_default: boolean
  }
) {
  if (input.is_default) {
    await executeSql('UPDATE user_addresses SET is_default = 0 WHERE user_id = ?', [userId])
  }
  const result = await executeSql(
    `INSERT INTO user_addresses
      (user_id, label, full_name, phone, address_line1, address_line2, landmark, city, state, pincode, country, is_default)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      userId,
      input.label,
      input.full_name,
      input.phone,
      input.address_line1,
      input.address_line2 ?? null,
      input.landmark ?? null,
      input.city,
      input.state,
      input.pincode,
      input.country,
      input.is_default ? 1 : 0,
    ]
  )
  return result.insertId
}

export async function deleteUserAddress(userId: number, addressId: number) {
  await executeSql('DELETE FROM user_addresses WHERE id = ? AND user_id = ?', [addressId, userId])
}

export async function listCustomersForAdmin(search = '', limit = 50, offset = 0) {
  const trimmed = search.trim()
  const whereClause = trimmed
    ? 'WHERE (u.name LIKE ? OR u.email LIKE ? OR u.phone LIKE ?)'
    : ''
  const params: (string | number)[] = trimmed
    ? [`%${trimmed}%`, `%${trimmed}%`, `%${trimmed}%`, limit, offset]
    : [limit, offset]

  return queryRows<RowDataPacket[]>(
    `SELECT u.id, u.uuid, u.name, u.email, u.phone, u.is_active, u.last_login_at, u.created_at,
            COUNT(o.id) AS order_count,
            COALESCE(SUM(CASE WHEN o.payment_status = 'paid' THEN o.grand_total ELSE 0 END), 0) AS total_spent
     FROM users u
     LEFT JOIN orders o ON o.user_id = u.id
     ${whereClause}
     GROUP BY u.id
     ORDER BY u.created_at DESC
     LIMIT ? OFFSET ?`,
    params
  )
}

// --- admin.repository.ts ---
export interface AdminRow extends RowDataPacket {
  id: number
  uuid: string
  role_id: number
  name: string
  email: string
  password_hash: string
  is_active: number
  last_login_at: string | null
  created_at: string
}

export async function findAdminByEmail(email: string): Promise<AdminRow | null> {
  return queryOne<AdminRow>(
    `SELECT id, uuid, role_id, name, email, password_hash, is_active, last_login_at, created_at
     FROM admins
     WHERE email = ?
     LIMIT 1`,
    [email.toLowerCase()]
  )
}

const adminCache = new Map<number, { data: AdminRow | null; expiresAt: number }>()

export function invalidateAdminCache(adminId?: number) {
  if (typeof adminId === 'number') {
    adminCache.delete(adminId)
  } else {
    adminCache.clear()
  }
}

export async function findActiveAdminById(adminId: number): Promise<AdminRow | null> {
  const cached = adminCache.get(adminId)
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data
  }

  const admin = await queryOne<AdminRow>(
    `SELECT id, uuid, role_id, name, email, password_hash, is_active, last_login_at, created_at
     FROM admins
     WHERE id = ?
     LIMIT 1`,
    [adminId]
  )
  adminCache.set(adminId, {
    data: admin ?? null,
    expiresAt: Date.now() + (admin ? 60_000 : 15_000),
  })
  return admin ?? null
}

export async function touchAdminLastLogin(adminId: number) {
  await executeSql('UPDATE admins SET last_login_at = NOW() WHERE id = ?', [adminId])
}

export async function listAdmins() {
  return queryRows<AdminRow[]>(
    `SELECT id, uuid, name, email, 'admin' AS role, is_active, last_login_at, created_at
     FROM admins
     ORDER BY id ASC`
  )
}

export async function createAdminUser(input: {
  name: string
  email: string
  passwordHash: string
}) {
  const res = await executeSql(
    'INSERT INTO admins (uuid, role_id, name, email, password_hash, is_active) VALUES (?, 1, ?, ?, ?, 1)',
    [crypto.randomUUID(), input.name, input.email.toLowerCase(), input.passwordHash]
  )
  return res.insertId
}

export async function writeAuditLog(input: {
  actorType: 'admin' | 'user' | 'system' | 'webhook'
  actorId?: number | null
  action: string
  entityType: string
  entityId?: string | number | null
  details?: Record<string, unknown> | null
  ipAddress?: string | null
}) {
  await executeSql(
    `INSERT INTO audit_logs (actor_type, actor_id, action, entity_type, entity_id, details, ip_address)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      input.actorType,
      input.actorId ?? null,
      input.action,
      input.entityType,
      input.entityId != null ? String(input.entityId) : null,
      input.details ? JSON.stringify(input.details) : null,
      input.ipAddress ?? null,
    ]
  )
}

export async function listAuditLogs(limit = 100) {
  return queryRows<RowDataPacket[]>(
    `SELECT l.*, a.name AS admin_name, a.email AS admin_email
     FROM audit_logs l
     LEFT JOIN admins a ON l.actor_type = 'admin' AND a.id = l.actor_id
     ORDER BY l.created_at DESC
     LIMIT ?`,
    [limit]
  )
}

// --- cart.repository.ts ---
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

// --- wishlist.repository.ts ---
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
