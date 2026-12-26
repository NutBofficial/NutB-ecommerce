import type { Metadata } from 'next'
import { ShopCatalogClient } from '@/components/products/ShopCatalogClient'
import { getCachedAllProducts, getCachedCategories } from '@/lib/cache/store-cache'
import type { CategoryDTO, ProductDTO } from '@/types'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Shop',
  description: 'Explore NUTB honey-infused nuts, seeds, bundles, and signature gift boxes.',
  alternates: { canonical: '/shop' },
}

export default async function ShopPage() {
  let products: ProductDTO[] = []
  let categories: CategoryDTO[] = []
  let dbError: string | null = null

  try {
    ;[products, categories] = await Promise.all([
      getCachedAllProducts(),
      getCachedCategories(),
    ])
  } catch (err) {
    dbError = err instanceof Error ? err.message : 'Unable to load catalog from TiDB.'
  }

  return (
    <ShopCatalogClient
      initialProducts={products}
      categories={categories}
      dbError={dbError}
    />
  )
}
