import type { RowDataPacket } from 'mysql2/promise'
import { executeSql, queryOne, queryRows } from './pool'

// --- cms.repository.ts ---
export interface ServingVideoDTO {
  id: number
  title: string
  video_url: string
  thumbnail_url: string | null
  display_order: number
  is_active: boolean
}

export interface TestimonialDTO {
  id: number
  author_name: string
  author_location: string | null
  rating: number
  quote: string
  is_featured_home: boolean
  is_active: boolean
  display_order: number
}

export async function listActiveServingVideos(limit = 4): Promise<ServingVideoDTO[]> {
  const rows = await queryRows<Array<RowDataPacket & ServingVideoDTO>>(
    'SELECT * FROM serving_videos WHERE is_active = 1 ORDER BY display_order ASC, id ASC LIMIT ?',
    [limit]
  )
  return rows.map((r) => ({ ...r, is_active: Boolean(r.is_active) }))
}

export async function listAllServingVideosForAdmin(): Promise<ServingVideoDTO[]> {
  const rows = await queryRows<Array<RowDataPacket & ServingVideoDTO>>(
    'SELECT * FROM serving_videos ORDER BY display_order ASC, id ASC'
  )
  return rows.map((r) => ({ ...r, is_active: Boolean(r.is_active) }))
}

export async function createServingVideo(input: {
  title: string
  video_url: string
  thumbnail_url?: string | null
  display_order?: number
  is_active?: boolean
}) {
  const res = await executeSql(
    `INSERT INTO serving_videos (title, video_url, thumbnail_url, display_order, is_active)
     VALUES (?, ?, ?, ?, ?)`,
    [
      input.title,
      input.video_url,
      input.thumbnail_url ?? null,
      input.display_order ?? 0,
      input.is_active !== false ? 1 : 0,
    ]
  )
  return res.insertId
}

export async function updateServingVideo(
  id: number,
  input: {
    title: string
    video_url: string
    thumbnail_url?: string | null
    display_order?: number
    is_active?: boolean
  }
) {
  await executeSql(
    `UPDATE serving_videos
     SET title = ?, video_url = ?, thumbnail_url = ?, display_order = ?, is_active = ?
     WHERE id = ?`,
    [
      input.title,
      input.video_url,
      input.thumbnail_url ?? null,
      input.display_order ?? 0,
      input.is_active !== false ? 1 : 0,
      id,
    ]
  )
}

export async function deleteServingVideo(id: number) {
  await executeSql('DELETE FROM serving_videos WHERE id = ?', [id])
}

export async function listFeaturedTestimonialsForHome(limit = 3): Promise<TestimonialDTO[]> {
  const rows = await queryRows<Array<RowDataPacket & TestimonialDTO>>(
    `SELECT * FROM testimonials
     WHERE is_active = 1 AND is_featured_home = 1
     ORDER BY display_order ASC, id ASC
     LIMIT ?`,
    [limit]
  )
  return rows.map((r) => ({
    ...r,
    is_featured_home: Boolean(r.is_featured_home),
    is_active: Boolean(r.is_active),
  }))
}

export async function listAllActiveTestimonials(): Promise<TestimonialDTO[]> {
  const rows = await queryRows<Array<RowDataPacket & TestimonialDTO>>(
    'SELECT * FROM testimonials WHERE is_active = 1 ORDER BY is_featured_home DESC, display_order ASC, id ASC'
  )
  return rows.map((r) => ({
    ...r,
    is_featured_home: Boolean(r.is_featured_home),
    is_active: Boolean(r.is_active),
  }))
}

export async function listAllTestimonialsForAdmin(): Promise<TestimonialDTO[]> {
  const rows = await queryRows<Array<RowDataPacket & TestimonialDTO>>(
    'SELECT * FROM testimonials ORDER BY is_featured_home DESC, display_order ASC, id ASC'
  )
  return rows.map((r) => ({
    ...r,
    is_featured_home: Boolean(r.is_featured_home),
    is_active: Boolean(r.is_active),
  }))
}

export async function createTestimonial(input: {
  author_name: string
  author_location?: string | null
  rating?: number
  quote: string
  is_featured_home?: boolean
  is_active?: boolean
  display_order?: number
}) {
  const res = await executeSql(
    `INSERT INTO testimonials (author_name, author_location, rating, quote, is_featured_home, is_active, display_order)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      input.author_name,
      input.author_location ?? null,
      Math.min(5, Math.max(1, Number(input.rating ?? 5))),
      input.quote,
      input.is_featured_home ? 1 : 0,
      input.is_active !== false ? 1 : 0,
      input.display_order ?? 0,
    ]
  )
  return res.insertId
}

export async function updateTestimonial(
  id: number,
  input: {
    author_name: string
    author_location?: string | null
    rating?: number
    quote: string
    is_featured_home?: boolean
    is_active?: boolean
    display_order?: number
  }
) {
  await executeSql(
    `UPDATE testimonials
     SET author_name = ?, author_location = ?, rating = ?, quote = ?, is_featured_home = ?, is_active = ?, display_order = ?
     WHERE id = ?`,
    [
      input.author_name,
      input.author_location ?? null,
      Math.min(5, Math.max(1, Number(input.rating ?? 5))),
      input.quote,
      input.is_featured_home ? 1 : 0,
      input.is_active !== false ? 1 : 0,
      input.display_order ?? 0,
      id,
    ]
  )
}

export async function deleteTestimonial(id: number) {
  await executeSql('DELETE FROM testimonials WHERE id = ?', [id])
}

// --- settings.repository.ts ---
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

// --- notification.repository.ts ---
export async function createAdminNotification(input: {
  title: string
  message: string
  linkUrl?: string | null
  channel?: 'in_app' | 'email' | 'whatsapp'
}) {
  await executeSql(
    `INSERT INTO notifications (recipient_type, channel, title, message, link_url)
     VALUES ('admin', ?, ?, ?, ?)`,
    [input.channel ?? 'in_app', input.title, input.message, input.linkUrl ?? null]
  )
}

export async function logWhatsAppMessage(input: {
  orderId?: number | null
  orderReference?: string | null
  recipientPhone: string
  direction: 'outbound_admin' | 'outbound_customer' | 'inbound_webhook'
  messageType: string
  messageBody: string
  providerMessageId?: string | null
  status: 'pending' | 'sent' | 'delivered' | 'read' | 'failed'
  errorMessage?: string | null
  responsePayload?: Record<string, unknown> | null
}) {
  await executeSql(
    `INSERT INTO whatsapp_order_logs
      (order_id, order_reference, recipient_phone, direction, message_type, message_body, provider_message_id, status, error_message, response_payload)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      input.orderId ?? null,
      input.orderReference ?? null,
      input.recipientPhone,
      input.direction,
      input.messageType,
      input.messageBody,
      input.providerMessageId ?? null,
      input.status,
      input.errorMessage ?? null,
      input.responsePayload ? JSON.stringify(input.responsePayload) : null,
    ]
  )
}

export async function listWhatsAppLogs(limit = 100) {
  return queryRows<RowDataPacket[]>(
    'SELECT * FROM whatsapp_order_logs ORDER BY created_at DESC LIMIT ?',
    [limit]
  )
}

export async function logEmailDelivery(input: {
  templateKey?: string | null
  recipientEmail: string
  subject: string
  orderId?: number | null
  providerMessageId?: string | null
  status: 'queued' | 'sent' | 'failed'
  errorMessage?: string | null
}) {
  await executeSql(
    `INSERT INTO email_logs (template_key, recipient_email, subject, order_id, provider_message_id, status, error_message)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      input.templateKey ?? null,
      input.recipientEmail,
      input.subject,
      input.orderId ?? null,
      input.providerMessageId ?? null,
      input.status,
      input.errorMessage ?? null,
    ]
  )
}
