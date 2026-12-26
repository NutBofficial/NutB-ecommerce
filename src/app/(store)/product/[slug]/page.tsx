import type { Metadata } from 'next'
import { notFound, permanentRedirect } from 'next/navigation'
import { ProductDetailClient } from '@/components/products/ProductDetailClient'
import {
  findProductSlugRedirect,
  findPublishedProductBySlug,
  listPublishedProducts,
} from '@/repositories/product.repository'
import { listApprovedReviewsForProduct } from '@/repositories/settings.repository'

export const dynamic = 'force-dynamic'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const product = await findPublishedProductBySlug(slug).catch(() => null)
  if (!product) return { title: 'Product Not Found' }
  return {
    title: product.seo_title || product.name,
    description: product.seo_description || product.short_description || product.description || undefined,
    alternates: { canonical: `/product/${product.slug}` },
    openGraph: {
      title: product.seo_title || product.name,
      description: product.seo_description || product.short_description || undefined,
      images: product.images[0]?.image_url ? [product.images[0].image_url] : undefined,
    },
  }
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  const product = await findPublishedProductBySlug(slug)

  if (!product) {
    const redirectedSlug = await findProductSlugRedirect(slug)
    if (redirectedSlug) {
      permanentRedirect(`/product/${redirectedSlug}`)
    }
    notFound()
  }

  const [allProducts, rawReviews] = await Promise.all([
    listPublishedProducts({ limit: 4 }),
    listApprovedReviewsForProduct(product.id).catch(() => []),
  ])
  const related = allProducts.filter((p) => p.id !== product.id).slice(0, 3)
  const initialReviews = rawReviews.map((r) => ({
    id: Number(r.id),
    product_id: Number(r.product_id),
    author_name: String(r.author_name),
    rating: Number(r.rating),
    title: r.title ? String(r.title) : null,
    comment: r.comment ? String(r.comment) : null,
    is_verified_purchase: Number(r.is_verified_purchase || 0),
    created_at: r.created_at ? new Date(r.created_at).toISOString() : new Date().toISOString(),
  }))

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    sku: product.sku,
    description: product.description || product.short_description,
    image: product.images.map((i) => i.image_url),
    offers: {
      '@type': 'Offer',
      priceCurrency: 'INR',
      price: product.price,
      availability:
        product.stock_quantity > 0
          ? 'https://schema.org/InStock'
          : 'https://schema.org/OutOfStock',
    },
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetailClient product={product} relatedProducts={related} initialReviews={initialReviews} />
    </>
  )
}
