'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { Box, MessageCircle, Minus, Plus, ShoppingBag, Zap } from 'lucide-react'
import {
  display,
  eyebrow,
  goldButton,
  iconButton,
  Photo,
  ProductArt,
  reveal,
  rupees,
  SparkSvg,
  wrap,
} from '@/components/common/FigmaArtwork'
import { useStore } from '@/components/common/StoreProvider'
import { ProductShowcaseGrid } from '@/components/products/ProductShowcaseGrid'
import { ProductReviews, type ProductReviewItem } from '@/components/products/ProductReviews'
import type { ProductDTO } from '@/types/store'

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
  const { addItem, setModal } = useStore()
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
    <section className={`${wrap} pt-24 pb-20`}>
      <div className="grid items-start gap-8 md:grid-cols-2 lg:gap-12">
        <div className="space-y-3">
          <div className="group [&>div]:aspect-[1.1] sm:[&>div]:aspect-[1.2]">
            {activeImageIdx === 0 ? (
              <ProductArt
                slug={product.slug}
                name={product.name}
                tag={product.badge_tag}
                color={product.card_bg_color}
                imageUrl={primaryImage}
                lazy={false}
                sizes="(max-width: 768px) 360px, 520px"
              />
            ) : (
              <div className="relative aspect-[1.1] overflow-hidden rounded-[1.15rem] bg-ink sm:aspect-[1.2]">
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

        <div className="rounded-3xl bg-white/8 p-6 ring-1 ring-white/15 backdrop-blur-md sm:p-8">
          <p className={`${eyebrow} text-honey`}>
            {product.badge_tag || product.category_name}
          </p>
          <h1 className={`${display} mt-2 text-[clamp(2rem,3.8vw,3.4rem)] leading-[.94] tracking-[-.03em]`}>
            {product.name}
          </h1>
          <p className="mt-2.5 text-xs font-bold text-[#eef1ff]/85">
            {activeVariant?.name || product.short_size_label}
          </p>

          <div className="mt-4 flex items-baseline gap-2.5">
            <span className="text-2xl font-extrabold sm:text-3xl">{rupees(activePrice)}</span>
            {activeCompare && activeCompare > activePrice && (
              <del className="text-base font-medium text-[#e1e8ff]/75">
                {rupees(activeCompare)}
              </del>
            )}
          </div>

          <p className="my-4 max-w-md text-sm leading-relaxed text-[#f1f3ff]">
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
              className={`${goldButton} flex-1 justify-center whitespace-nowrap px-4 sm:px-7 disabled:cursor-not-allowed disabled:opacity-50`}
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
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2.5">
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
              className="inline-flex min-h-12 w-full items-center justify-center gap-1.5 rounded-full bg-white px-3 text-xs font-extrabold whitespace-nowrap text-ink transition hover:-translate-y-0.5 hover:bg-cream disabled:cursor-not-allowed disabled:opacity-50 sm:gap-2 sm:px-4 sm:text-sm"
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
              className="inline-flex min-h-12 w-full items-center justify-center gap-1.5 rounded-full bg-emerald-500 px-3 text-xs font-extrabold whitespace-nowrap text-white transition hover:-translate-y-0.5 hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50 sm:gap-2 sm:px-4 sm:text-sm"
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
