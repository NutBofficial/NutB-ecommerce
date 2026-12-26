import type { RowDataPacket } from 'mysql2/promise'
import { executeSql, queryOne, queryRows } from '@/lib/db/query'

export async function getPublicWebsiteSettings(): Promise<Record<string, string>> {
  const rows = await queryRows<Array<RowDataPacket & { setting_key: string; setting_value: string | null }>>(
    'SELECT setting_key, setting_value FROM website_settings WHERE is_public = 1'
  )
  const map: Record<string, string> = {}
  for (const row of rows) {
    if (row.setting_value !== null) {
      map[row.setting_key] = row.setting_value
    }
  }
  return map
}

export async function listAllWebsiteSettings() {
  return queryRows<RowDataPacket[]>('SELECT * FROM website_settings ORDER BY setting_group, setting_key')
}

export async function upsertWebsiteSetting(key: string, value: string, group = 'general') {
  await executeSql(
    `INSERT INTO website_settings (setting_key, setting_value, setting_group, is_public)
     VALUES (?, ?, ?, 1)
     ON DUPLICATE KEY UPDATE setting_value = VALUES(setting_value)`,
    [key, value, group]
  )
}

export async function getPageBySlug(slug: string) {
  return queryOne<RowDataPacket & { id: number; title: string; slug: string; content: string; seo_title: string | null; seo_description: string | null }>(
    'SELECT * FROM pages WHERE slug = ? AND is_published = 1 LIMIT 1',
    [slug]
  )
}

export async function listPagesForAdmin() {
  return queryRows<RowDataPacket[]>('SELECT * FROM pages ORDER BY id ASC')
}

export async function listBannersForAdmin() {
  return queryRows<RowDataPacket[]>('SELECT * FROM banners ORDER BY display_order ASC, id ASC')
}

export async function listEmailTemplatesForAdmin() {
  return queryRows<RowDataPacket[]>('SELECT * FROM email_templates ORDER BY id ASC')
}

export async function listReviewsForAdmin() {
  return queryRows<RowDataPacket[]>(
    `SELECT r.*, p.name AS product_name
     FROM reviews r
     JOIN products p ON p.id = r.product_id
     ORDER BY r.created_at DESC`
  )
}

export interface ProductReviewRow extends RowDataPacket {
  id: number
  product_id: number
  author_name: string
  rating: number
  title: string | null
  comment: string | null
  is_verified_purchase: number
  created_at: string
}

export async function listApprovedReviewsForProduct(productId: number): Promise<ProductReviewRow[]> {
  return queryRows<ProductReviewRow[]>(
    `SELECT id, product_id, author_name, rating, title, comment, is_verified_purchase, created_at
     FROM reviews
     WHERE product_id = ? AND is_approved = 1
     ORDER BY created_at DESC`,
    [productId]
  )
}

export async function createProductReview(input: {
  productId: number
  userId?: number | null
  authorName: string
  rating: number
  title?: string | null
  comment: string
}): Promise<number> {
  const result = await executeSql(
    `INSERT INTO reviews (product_id, user_id, author_name, rating, title, comment, is_approved)
     VALUES (?, ?, ?, ?, ?, ?, 1)`,
    [
      input.productId,
      input.userId ?? null,
      input.authorName,
      input.rating,
      input.title || null,
      input.comment,
    ]
  )
  return Number(result.insertId)
}
