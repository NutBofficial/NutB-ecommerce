import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ShopCatalogClient } from '@/components/products/ShopCatalogClient'
import { findCategoryBySlug, listActiveCategories } from '@/repositories/category.repository'
import { listPublishedProducts } from '@/repositories/product.repository'

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>
}): Promise<Metadata> {
  const { category: slug } = await params
  const cat = await findCategoryBySlug(slug).catch(() => null)
  if (!cat) return { title: 'Category Not Found' }
  return {
    title: cat.seo_title || cat.name,
    description: cat.seo_description || cat.description || `Shop ${cat.name} at NUTB.`,
    alternates: { canonical: `/shop/${cat.slug}` },
  }
}

export default async function CategoryShopPage({
  params,
}: {
  params: Promise<{ category: string }>
}) {
  const { category: slug } = await params
  const [cat, categories, products] = await Promise.all([
    findCategoryBySlug(slug),
    listActiveCategories(),
    listPublishedProducts({ categorySlug: slug }),
  ])

  if (!cat) notFound()

  return (
    <ShopCatalogClient
      initialProducts={products}
      categories={categories}
      activeCategorySlug={slug}
      pageTitle={`${cat.name}.`}
    />
  )
}
