import type { MetadataRoute } from 'next'
import { listActiveCategories } from '@/repositories/category.repository'
import { listPublishedProducts } from '@/repositories/product.repository'

export const dynamic = 'force-dynamic'

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'

  const staticRoutes = [
    '',
    '/shop',
    '/story',
    '/faq',
    '/about',
    '/contact',
    '/track-order',
    '/privacy-policy',
    '/terms-and-conditions',
    '/shipping-policy',
    '/return-refund-policy',
  ].map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
  }))

  const [categories, products] = await Promise.all([
    listActiveCategories().catch(() => []),
    listPublishedProducts().catch(() => []),
  ])

  const categoryRoutes = categories.map((c) => ({
    url: `${baseUrl}/shop/${c.slug}`,
    lastModified: new Date(),
  }))

  const productRoutes = products.map((p) => ({
    url: `${baseUrl}/product/${p.slug}`,
    lastModified: new Date(),
  }))

  return [...staticRoutes, ...categoryRoutes, ...productRoutes]
}
