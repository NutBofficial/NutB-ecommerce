import type { RowDataPacket } from 'mysql2/promise'
import { executeSql, queryRows } from '@/lib/db/query'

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
