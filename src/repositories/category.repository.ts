import type { RowDataPacket } from 'mysql2/promise'
import { executeSql, queryOne, queryRows } from '@/lib/db/query'
import type { CategoryDTO } from '@/types'

interface CategoryRow extends RowDataPacket {
  id: number
  name: string
  slug: string
  description: string | null
  image_url: string | null
  display_order: number
  is_active: number
  seo_title: string | null
  seo_description: string | null
}

function mapCategory(row: CategoryRow): CategoryDTO {
  return {
    ...row,
    is_active: Boolean(row.is_active),
  }
}

export async function listActiveCategories(): Promise<CategoryDTO[]> {
  const rows = await queryRows<CategoryRow[]>(
    'SELECT * FROM categories WHERE is_active = 1 ORDER BY display_order ASC, id ASC'
  )
  return rows.map(mapCategory)
}

export async function listAllCategories(): Promise<CategoryDTO[]> {
  const rows = await queryRows<CategoryRow[]>(
    'SELECT * FROM categories ORDER BY display_order ASC, id ASC'
  )
  return rows.map(mapCategory)
}

export async function findCategoryBySlug(slug: string): Promise<CategoryDTO | null> {
  const row = await queryOne<CategoryRow>('SELECT * FROM categories WHERE slug = ? LIMIT 1', [slug])
  return row ? mapCategory(row) : null
}

export async function createCategory(input: {
  name: string
  slug: string
  description?: string | null
  image_url?: string | null
  display_order?: number
  is_active?: boolean
  seo_title?: string | null
  seo_description?: string | null
}): Promise<number> {
  const res = await executeSql(
    `INSERT INTO categories (name, slug, description, image_url, display_order, is_active, seo_title, seo_description)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      input.name,
      input.slug,
      input.description ?? null,
      input.image_url ?? null,
      input.display_order ?? 0,
      input.is_active !== false ? 1 : 0,
      input.seo_title ?? null,
      input.seo_description ?? null,
    ]
  )
  return res.insertId
}

export async function updateCategory(
  id: number,
  input: {
    name: string
    slug: string
    description?: string | null
    image_url?: string | null
    display_order?: number
    is_active?: boolean
    seo_title?: string | null
    seo_description?: string | null
  }
) {
  await executeSql(
    `UPDATE categories
     SET name = ?, slug = ?, description = ?, image_url = ?, display_order = ?, is_active = ?, seo_title = ?, seo_description = ?
     WHERE id = ?`,
    [
      input.name,
      input.slug,
      input.description ?? null,
      input.image_url ?? null,
      input.display_order ?? 0,
      input.is_active !== false ? 1 : 0,
      input.seo_title ?? null,
      input.seo_description ?? null,
      id,
    ]
  )
}

export async function deleteCategory(id: number) {
  await executeSql('DELETE FROM categories WHERE id = ?', [id])
}
