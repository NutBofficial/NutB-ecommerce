import crypto from 'node:crypto'
import type { RowDataPacket } from 'mysql2/promise'
import { executeSql, queryOne, queryRows } from '@/lib/db/query'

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
  const like = `%${search}%`
  return queryRows<RowDataPacket[]>(
    `SELECT u.id, u.uuid, u.name, u.email, u.phone, u.is_active, u.last_login_at, u.created_at,
            COUNT(o.id) AS order_count,
            COALESCE(SUM(CASE WHEN o.payment_status = 'paid' THEN o.grand_total ELSE 0 END), 0) AS total_spent
     FROM users u
     LEFT JOIN orders o ON o.user_id = u.id
     WHERE (? = '' OR u.name LIKE ? OR u.email LIKE ? OR u.phone LIKE ?)
     GROUP BY u.id
     ORDER BY u.created_at DESC
     LIMIT ? OFFSET ?`,
    [search, like, like, like, limit, offset]
  )
}
