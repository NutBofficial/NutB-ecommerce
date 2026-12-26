'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { ArrowLeft, Box, Heart, MessageCircle, Minus, Plus, ShoppingBag, Zap } from 'lucide-react'
import {
  display,
  eyebrow,
  goldButton,
  iconButton,
  Photo,
  ProductArt,
  rupees,
  SparkSvg,
  wrap,
} from '@/components/common/FigmaArtwork'
import { useStore } from '@/components/common/StoreProvider'
import { ProductShowcaseGrid } from '@/components/products/ProductShowcaseGrid'
import { ProductReviews, type ProductReviewItem } from '@/components/products/ProductReviews'
import type { ProductDTO } from '@/types'

export function ProductDetailClient({
  product,
  relatedProducts,
  initialReviews = [],
}: {
  product: ProductDTO
  relatedProducts: ProductDTO[]
  initialReviews?: ProductReviewItem[]
}) {
  const router = useRouter()
  const { addItem, setModal, wishlistIds, toggleWishlist } = useStore()
  const [quantity, setQuantity] = useState(1)
  const [selectedVariantId, setSelectedVariantId] = useState<number | null>(
    product.variants.find((v) => v.is_default)?.id ?? product.variants[0]?.id ?? null
  )
  const [activeImageIdx, setActiveImageIdx] = useState(0)

  const activeVariant = product.variants.find((v) => v.id === selectedVariantId) ?? null
  const activePrice = activeVariant ? activeVariant.price : product.price
  const activeCompare = activeVariant ? activeVariant.compare_at_price : product.compare_at_price
  const primaryImage =
    product.images[activeImageIdx]?.image_url || product.images[0]?.image_url || '/images/jar.webp'
  const inWishlist = wishlistIds.includes(product.id)
  const outOfStock = product.stock_quantity <= 0

  useEffect(() => {
    try {
      const key = 'nutb_recently_viewed'
      const existing = JSON.parse(localStorage.getItem(key) || '[]') as string[]
      const next = [product.slug, ...existing.filter((s) => s !== product.slug)].slice(0, 6)
      localStorage.setItem(key, JSON.stringify(next))
    } catch {
      // ignore
    }
  }, [product.slug])

  return (
    <section className={`${wrap} pt-21 pb-20`}>
      <Link
        href="/shop"
        className="mb-4 inline-flex min-h-11 items-center gap-2 text-sm font-extrabold text-honey hover:underline"
      >
        <ArrowLeft size={18} /> Back to shop
      </Link>

      <div className="grid items-center gap-8 md:grid-cols-2 lg:gap-13">
        <div className="space-y-3">
          <div className="group">
            {activeImageIdx === 0 ? (
              <ProductArt
                slug={product.slug}
                name={product.name}
                tag={product.badge_tag}
                color={product.card_bg_color}
                imageUrl={primaryImage}
              />
            ) : (
              <div className="relative aspect-[1.3] overflow-hidden rounded-[1.15rem] bg-ink">
                <Photo src={primaryImage} alt={product.name} className="size-full object-cover" />
              </div>
            )}
          </div>
          {product.images.length > 1 && (
            <div className="flex gap-2">
              {product.images.map((img, idx) => (
                <button
                  key={img.id}
                  type="button"
                  onClick={() => setActiveImageIdx(idx)}
                  className={`size-16 overflow-hidden rounded-xl border-2 transition ${
                    activeImageIdx === idx ? 'border-honey' : 'border-white/25 opacity-75'
                  }`}
                >
                  <Photo src={img.image_url} alt={img.alt_text || product.name} className="size-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div>
          <p className={`${eyebrow} text-honey`}>
            {product.badge_tag || product.category_name}
          </p>
          <h1 className={`${display} mt-3 text-[clamp(3rem,5.8vw,5.5rem)] leading-[.88]`}>
            {product.name}
          </h1>
          <p className="mt-3 text-sm font-bold text-[#eef1ff]">
            {activeVariant?.name || product.short_size_label} · SKU: {activeVariant?.sku || product.sku}
          </p>

          <p className="mt-4 text-3xl font-extrabold">
            {rupees(activePrice)}
            {activeCompare && activeCompare > activePrice && (
              <del className="ml-2 text-lg font-medium text-[#e1e8ff]">
                {rupees(activeCompare)}
              </del>
            )}
          </p>

          <p className="my-5 max-w-md leading-relaxed text-[#f1f3ff]">
            {product.description || product.short_description}
          </p>

          {product.variants.length > 1 && (
            <div className="mb-5">
              <p className="mb-2 text-xs font-extrabold uppercase tracking-wider text-honey">
                Select option
              </p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => (
                  <button
                    key={v.id}
                    type="button"
                    onClick={() => setSelectedVariantId(v.id)}
                    className={`min-h-10 rounded-full border px-4 text-sm font-bold transition ${
                      selectedVariantId === v.id
                        ? 'border-honey bg-honey text-ink'
                        : 'border-white/40 text-white hover:border-honey'
                    }`}
                  >
                    {v.name} · {rupees(v.price)}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-nowrap items-center gap-2 sm:flex-wrap sm:gap-3">
            <div className="inline-flex items-center rounded-full bg-cream text-ink">
              <button
                type="button"
                aria-label="Decrease quantity"
                disabled={quantity <= 1}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className={`${iconButton} disabled:opacity-45`}
              >
                <Minus size={16} />
              </button>
              <span className="min-w-7 text-center text-sm font-bold">{quantity}</span>
              <button
                type="button"
                aria-label="Increase quantity"
                onClick={() => setQuantity((q) => q + 1)}
                className={iconButton}
              >
                <Plus size={16} />
              </button>
            </div>

            <button
              type="button"
              disabled={outOfStock}
              className={`${goldButton} flex-1 justify-center whitespace-nowrap px-4 sm:flex-initial sm:px-7 disabled:cursor-not-allowed disabled:opacity-50`}
              onClick={() =>
                addItem(
                  {
                    productId: product.id,
                    variantId: activeVariant?.id ?? null,
                    slug: product.slug,
                    name: product.name,
                    variantName: activeVariant?.name || product.short_size_label,
                    price: activePrice,
                    compareAtPrice: activeCompare,
                    cardBgColor: product.card_bg_color,
                    imageUrl: primaryImage,
                  },
                  quantity
                )
              }
            >
              <ShoppingBag size={18} /> {outOfStock ? 'Out of stock' : 'Add to bag'}
            </button>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id, product.name)}
              aria-label="Toggle wishlist"
              className="inline-flex size-12 shrink-0 items-center justify-center gap-2 rounded-full border border-white/45 text-sm font-bold text-white hover:bg-white hover:text-ink sm:min-h-12 sm:w-auto sm:px-4"
            >
              <Heart size={18} className={inWishlist ? 'fill-honey text-honey' : ''} />
              <span className="hidden sm:inline">{inWishlist ? 'Saved' : 'Save'}</span>
            </button>
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 sm:flex sm:flex-wrap sm:gap-2.5">
            <button
              type="button"
              disabled={outOfStock}
              onClick={() => {
                addItem(
                  {
                    productId: product.id,
                    variantId: activeVariant?.id ?? null,
                    slug: product.slug,
                    name: product.name,
                    variantName: activeVariant?.name || product.short_size_label,
                    price: activePrice,
                    compareAtPrice: activeCompare,
                    cardBgColor: product.card_bg_color,
                    imageUrl: primaryImage,
                  },
                  quantity
                )
                setModal(null)
                router.push('/checkout')
              }}
              className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-full bg-white px-3 text-xs font-extrabold whitespace-nowrap text-ink transition hover:-translate-y-0.5 hover:bg-cream disabled:cursor-not-allowed disabled:opacity-50 sm:gap-2 sm:px-6 sm:text-sm"
            >
              <Zap size={16} className="shrink-0 text-cobalt" /> Buy now
            </button>

            <button
              type="button"
              disabled={outOfStock}
              onClick={() => {
                addItem(
                  {
                    productId: product.id,
                    variantId: activeVariant?.id ?? null,
                    slug: product.slug,
                    name: product.name,
                    variantName: activeVariant?.name || product.short_size_label,
                    price: activePrice,
                    compareAtPrice: activeCompare,
                    cardBgColor: product.card_bg_color,
                    imageUrl: primaryImage,
                  },
                  quantity
                )
                setModal(null)
                router.push('/checkout?method=whatsapp')
              }}
              className="inline-flex min-h-12 items-center justify-center gap-1.5 rounded-full bg-emerald-500 px-3 text-xs font-extrabold whitespace-nowrap text-white transition hover:-translate-y-0.5 hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50 sm:gap-2 sm:px-6 sm:text-sm"
            >
              <MessageCircle size={16} className="shrink-0" /> Order via WhatsApp
            </button>
          </div>

          <p className="mt-5 flex items-center gap-2 text-sm font-bold text-[#eef1ff]">
            <Box size={18} className="text-honey" />
            {outOfStock
              ? 'Currently out of stock'
              : `In stock (${product.stock_quantity} available) · Free delivery over ₹699`}
          </p>
        </div>
      </div>

      <ProductReviews
        productId={product.id}
        productName={product.name}
        initialReviews={initialReviews}
      />

      {relatedProducts.length > 0 && (
        <div className="mt-20 border-t border-white/20 pt-14">
          <h2 className={`${display} mb-6 text-4xl text-white`}>More from the pantry.</h2>
          <ProductShowcaseGrid products={relatedProducts} />
        </div>
      )}
    </section>
  )
}
