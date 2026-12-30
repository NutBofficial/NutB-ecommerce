import type { RowDataPacket } from 'mysql2/promise'
import { executeSql, queryOne, queryRows, withTransaction } from './pool'
import type { CategoryDTO, ProductDTO, ProductImageDTO, ProductVariantDTO } from '@/types/store'

// --- product.repository.ts ---
interface ProductRow extends RowDataPacket {
  id: number
  category_id: number
  category_name: string
  category_slug: string
  name: string
  slug: string
  sku: string
  badge_tag: string | null
  card_bg_color: string
  short_size_label: string | null
  short_description: string | null
  description: string | null
  price: number
  compare_at_price: number | null
  is_featured: number
  is_published: number
  seo_title: string | null
  seo_description: string | null
  stock_quantity: number | null
  reserved_quantity: number | null
  low_stock_threshold: number | null
}

async function attachProductRelations(rows: ProductRow[]): Promise<ProductDTO[]> {
  if (!rows.length) return []
  const ids = rows.map((r) => r.id)
  const placeholders = ids.map(() => '?').join(',')

  const [images, variants] = await Promise.all([
    queryRows<Array<RowDataPacket & ProductImageDTO>>(
      `SELECT id, product_id, image_url, alt_text, display_order, is_primary
       FROM product_images
       WHERE product_id IN (${placeholders})
       ORDER BY is_primary DESC, display_order ASC, id ASC`,
      ids
    ),
    queryRows<Array<RowDataPacket & ProductVariantDTO>>(
      `SELECT v.id, v.product_id, v.name, v.sku, v.weight_label, v.price, v.compare_at_price, v.is_default, v.is_active,
              COALESCE(i.stock_quantity, 0) AS stock_quantity
       FROM product_variants v
       LEFT JOIN inventory i ON i.variant_id = v.id
       WHERE v.product_id IN (${placeholders}) AND v.is_active = 1
       ORDER BY v.is_default DESC, v.id ASC`,
      ids
    ),
  ])

  return rows.map((r) => ({
    id: r.id,
    category_id: r.category_id,
    category_name: r.category_name,
    category_slug: r.category_slug,
    name: r.name,
    slug: r.slug,
    sku: r.sku,
    badge_tag: r.badge_tag,
    card_bg_color: r.card_bg_color,
    short_size_label: r.short_size_label,
    short_description: r.short_description,
    description: r.description,
    price: Number(r.price),
    compare_at_price: r.compare_at_price != null ? Number(r.compare_at_price) : null,
    is_featured: Boolean(r.is_featured),
    is_published: Boolean(r.is_published),
    seo_title: r.seo_title,
    seo_description: r.seo_description,
    stock_quantity: Number(r.stock_quantity ?? 0),
    reserved_quantity: Number(r.reserved_quantity ?? 0),
    low_stock_threshold: Number(r.low_stock_threshold ?? 10),
    images: images
      .filter((img) => img.product_id === r.id)
      .map((img) => ({ ...img, is_primary: Boolean(img.is_primary) })),
    variants: variants
      .filter((v) => v.product_id === r.id)
      .map((v) => ({
        ...v,
        price: Number(v.price),
        compare_at_price: v.compare_at_price != null ? Number(v.compare_at_price) : null,
        is_default: Boolean(v.is_default),
        is_active: Boolean(v.is_active),
        stock_quantity: Number(v.stock_quantity ?? 0),
      })),
  }))
}

export async function listPublishedProducts(options?: {
  categorySlug?: string
  search?: string
  sort?: 'featured' | 'low' | 'high' | 'newest'
  minPrice?: number
  maxPrice?: number
  featuredOnly?: boolean
  limit?: number
}): Promise<ProductDTO[]> {
  const conditions = ['p.is_published = 1']
  const params: (string | number)[] = []

  if (options?.categorySlug && options.categorySlug !== 'all') {
    conditions.push('c.slug = ?')
    params.push(options.categorySlug)
  }
  if (options?.featuredOnly) {
    conditions.push('p.is_featured = 1')
  }
  if (options?.search?.trim()) {
    const q = `%${options.search.trim()}%`
    conditions.push('(p.name LIKE ? OR p.sku LIKE ? OR c.name LIKE ?)')
    params.push(q, q, q)
  }
  if (typeof options?.minPrice === 'number') {
    conditions.push('p.price >= ?')
    params.push(options.minPrice)
  }
  if (typeof options?.maxPrice === 'number') {
    conditions.push('p.price <= ?')
    params.push(options.maxPrice)
  }

  let orderBy = 'p.is_featured DESC, p.id ASC'
  if (options?.sort === 'low') orderBy = 'p.price ASC'
  else if (options?.sort === 'high') orderBy = 'p.price DESC'
  else if (options?.sort === 'newest') orderBy = 'p.created_at DESC'

  const limitClause = options?.limit ? 'LIMIT ?' : ''
  if (options?.limit) params.push(options.limit)

  const rows = await queryRows<ProductRow[]>(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug,
            COALESCE(SUM(i.stock_quantity), 0) AS stock_quantity,
            COALESCE(SUM(i.reserved_quantity), 0) AS reserved_quantity,
            COALESCE(MIN(i.low_stock_threshold), 10) AS low_stock_threshold
     FROM products p
     JOIN categories c ON c.id = p.category_id
     LEFT JOIN inventory i ON i.product_id = p.id
     WHERE ${conditions.join(' AND ')}
     GROUP BY p.id, c.name, c.slug
     ORDER BY ${orderBy}
     ${limitClause}`,
    params
  )

  return attachProductRelations(rows)
}

export async function findPublishedProductBySlug(slug: string): Promise<ProductDTO | null> {
  const row = await queryOne<ProductRow>(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug,
            COALESCE(SUM(i.stock_quantity), 0) AS stock_quantity,
            COALESCE(SUM(i.reserved_quantity), 0) AS reserved_quantity,
            COALESCE(MIN(i.low_stock_threshold), 10) AS low_stock_threshold
     FROM products p
     JOIN categories c ON c.id = p.category_id
     LEFT JOIN inventory i ON i.product_id = p.id
     WHERE p.slug = ? AND p.is_published = 1
     GROUP BY p.id, c.name, c.slug
     LIMIT 1`,
    [slug]
  )
  if (!row) return null
  const attached = await attachProductRelations([row])
  return attached[0] ?? null
}

export async function findProductSlugRedirect(oldSlug: string): Promise<string | null> {
  const row = await queryOne<RowDataPacket & { new_slug: string }>(
    `SELECT new_slug FROM slug_redirects WHERE entity_type = 'product' AND old_slug = ? LIMIT 1`,
    [oldSlug]
  )
  return row?.new_slug ?? null
}

export async function listAllProductsForAdmin(): Promise<ProductDTO[]> {
  const rows = await queryRows<ProductRow[]>(
    `SELECT p.*, c.name AS category_name, c.slug AS category_slug,
            COALESCE(SUM(i.stock_quantity), 0) AS stock_quantity,
            COALESCE(SUM(i.reserved_quantity), 0) AS reserved_quantity,
            COALESCE(MIN(i.low_stock_threshold), 10) AS low_stock_threshold
     FROM products p
     JOIN categories c ON c.id = p.category_id
     LEFT JOIN inventory i ON i.product_id = p.id
     GROUP BY p.id, c.name, c.slug
     ORDER BY p.id DESC`
  )
  return attachProductRelations(rows)
}

export async function createProductWithInventory(input: {
  category_id: number
  name: string
  slug: string
  sku: string
  badge_tag?: string | null
  card_bg_color: string
  short_size_label?: string | null
  short_description?: string | null
  description?: string | null
  price: number
  compare_at_price?: number | null
  is_featured: boolean
  is_published: boolean
  seo_title?: string | null
  seo_description?: string | null
  stock_quantity: number
  low_stock_threshold: number
  image_url?: string | null
}): Promise<number> {
  return withTransaction(async (tx) => {
    const prodRes = await tx.execute(
      `INSERT INTO products
        (category_id, name, slug, sku, badge_tag, card_bg_color, short_size_label, short_description,
         description, price, compare_at_price, is_featured, is_published, seo_title, seo_description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        input.category_id,
        input.name,
        input.slug,
        input.sku,
        input.badge_tag ?? null,
        input.card_bg_color,
        input.short_size_label ?? null,
        input.short_description ?? null,
        input.description ?? null,
        input.price,
        input.compare_at_price ?? null,
        input.is_featured ? 1 : 0,
        input.is_published ? 1 : 0,
        input.seo_title ?? null,
        input.seo_description ?? null,
      ]
    )
    const productId = prodRes.insertId

    if (input.image_url) {
      await tx.execute(
        'INSERT INTO product_images (product_id, image_url, alt_text, display_order, is_primary) VALUES (?, ?, ?, 1, 1)',
        [productId, input.image_url, input.name]
      )
    }

    const varRes = await tx.execute(
      `INSERT INTO product_variants (product_id, name, sku, weight_label, price, compare_at_price, is_default, is_active)
       VALUES (?, ?, ?, ?, ?, ?, 1, 1)`,
      [
        productId,
        input.short_size_label || 'Standard',
        `${input.sku}-V1`,
        input.short_size_label ?? null,
        input.price,
        input.compare_at_price ?? null,
      ]
    )

    await tx.execute(
      `INSERT INTO inventory (product_id, variant_id, stock_quantity, reserved_quantity, low_stock_threshold)
       VALUES (?, ?, ?, 0, ?)`,
      [productId, varRes.insertId, input.stock_quantity, input.low_stock_threshold]
    )

    return productId
  })
}

export async function updateProductWithInventory(
  productId: number,
  input: {
    category_id: number
    name: string
    slug: string
    sku: string
    badge_tag?: string | null
    card_bg_color: string
    short_size_label?: string | null
    short_description?: string | null
    description?: string | null
    price: number
    compare_at_price?: number | null
    is_featured: boolean
    is_published: boolean
    seo_title?: string | null
    seo_description?: string | null
    stock_quantity: number
    low_stock_threshold: number
    image_url?: string | null
  }
) {
  await withTransaction(async (tx) => {
    const existing = await tx.queryOne<RowDataPacket & { slug: string }>(
      'SELECT slug FROM products WHERE id = ?',
      [productId]
    )
    if (existing && existing.slug !== input.slug) {
      await tx.execute(
        `INSERT INTO slug_redirects (entity_type, old_slug, new_slug)
         VALUES ('product', ?, ?)
         ON DUPLICATE KEY UPDATE new_slug = VALUES(new_slug)`,
        [existing.slug, input.slug]
      )
    }

    await tx.execute(
      `UPDATE products
       SET category_id = ?, name = ?, slug = ?, sku = ?, badge_tag = ?, card_bg_color = ?,
           short_size_label = ?, short_description = ?, description = ?, price = ?, compare_at_price = ?,
           is_featured = ?, is_published = ?, seo_title = ?, seo_description = ?
       WHERE id = ?`,
      [
        input.category_id,
        input.name,
        input.slug,
        input.sku,
        input.badge_tag ?? null,
        input.card_bg_color,
        input.short_size_label ?? null,
        input.short_description ?? null,
        input.description ?? null,
        input.price,
        input.compare_at_price ?? null,
        input.is_featured ? 1 : 0,
        input.is_published ? 1 : 0,
        input.seo_title ?? null,
        input.seo_description ?? null,
        productId,
      ]
    )

    if (input.image_url) {
      const primary = await tx.queryOne<RowDataPacket & { id: number }>(
        'SELECT id FROM product_images WHERE product_id = ? AND is_primary = 1 LIMIT 1',
        [productId]
      )
      if (primary) {
        await tx.execute('UPDATE product_images SET image_url = ?, alt_text = ? WHERE id = ?', [
          input.image_url,
          input.name,
          primary.id,
        ])
      } else {
        await tx.execute(
          'INSERT INTO product_images (product_id, image_url, alt_text, display_order, is_primary) VALUES (?, ?, ?, 1, 1)',
          [productId, input.image_url, input.name]
        )
      }
    }

    await tx.execute(
      `UPDATE inventory SET stock_quantity = ?, low_stock_threshold = ? WHERE product_id = ?`,
      [input.stock_quantity, input.low_stock_threshold, productId]
    )
  })
}

export async function deleteProduct(productId: number) {
  await executeSql('DELETE FROM products WHERE id = ?', [productId])
}

// --- category.repository.ts ---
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

// --- inventory.repository.ts ---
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
