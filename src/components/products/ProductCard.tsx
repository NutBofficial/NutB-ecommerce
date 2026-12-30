'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Heart, ShoppingBag } from 'lucide-react'
import { ProductArt, rupees } from '@/components/common/FigmaArtwork'
import { useStore } from '@/components/common/StoreProvider'
import type { ProductDTO } from '@/types/store'

export function ProductCard({ product }: { product: ProductDTO }) {
  const router = useRouter()
  const { addItem, wishlistIds, toggleWishlist } = useStore()
  const primaryImage = product.images[0]?.image_url || '/images/jar.webp'
  const defaultVariant = product.variants.find((v) => v.is_default) || product.variants[0] || null
  const inWishlist = wishlistIds.includes(product.id)
  const outOfStock = product.stock_quantity <= 0

  const hasDiscount =
    typeof product.compare_at_price === 'number' && product.compare_at_price > product.price
  const discountPct = hasDiscount
    ? Math.round(((product.compare_at_price! - product.price) / product.compare_at_price!) * 100)
    : 0

  const cartPayload = {
    productId: product.id,
    variantId: defaultVariant?.id ?? null,
    slug: product.slug,
    name: product.name,
    variantName: defaultVariant?.name || product.short_size_label,
    price: product.price,
    compareAtPrice: product.compare_at_price,
    cardBgColor: product.card_bg_color,
    imageUrl: primaryImage,
  }

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="group relative flex min-w-0 flex-col overflow-hidden rounded-2xl bg-white text-ink shadow-sm ring-1 ring-ink/10 transition hover:shadow-xl sm:rounded-3xl"
    >
      <button
        type="button"
        onClick={() => toggleWishlist(product.id, product.name)}
        aria-label={inWishlist ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
        className="absolute top-2.5 right-2.5 z-20 grid size-8 place-items-center rounded-full text-ink transition hover:scale-110 sm:top-3.5 sm:right-3.5 sm:size-9"
      >
        <Heart
          size={15}
          className={`${inWishlist ? 'fill-cobalt text-cobalt' : 'text-ink'} sm:size-[17px]`}
        />
      </button>

      <Link href={`/product/${product.slug}`} className="block overflow-hidden">
        <ProductArt
          slug={product.slug}
          name={product.name}
          tag={product.badge_tag}
          color={product.card_bg_color}
          imageUrl={primaryImage}
        />
      </Link>

      <div className="flex flex-1 flex-col justify-between gap-2 p-2.5 sm:p-3.5">
        <div className="min-w-0">
          <p className="hidden truncate text-[10px] font-extrabold uppercase tracking-wider text-cobalt sm:block sm:text-[11px]">
            {product.short_size_label || product.category_name}
          </p>
          <Link
            href={`/product/${product.slug}`}
            className="mt-0.5 block truncate text-sm font-extrabold leading-snug text-ink hover:underline sm:text-base"
          >
            {product.name}
          </Link>

          <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
            <span className="text-sm font-extrabold text-ink sm:text-base">
              {rupees(product.price)}
            </span>
            {hasDiscount && (
              <>
                <del className="text-xs font-medium text-[#514d67]">
                  {rupees(product.compare_at_price!)}
                </del>
                {discountPct > 0 && (
                  <span className="rounded-full bg-honey/30 px-2 py-0.5 text-[10px] font-extrabold text-ink">
                    {discountPct}% OFF
                  </span>
                )}
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-1.5 pt-0.5 sm:gap-2">
          <button
            type="button"
            disabled={outOfStock}
            onClick={() => {
              addItem(cartPayload)
              router.push('/checkout')
            }}
            className="min-h-8 flex-1 rounded-full bg-cobalt px-2 text-[11px] font-extrabold whitespace-nowrap text-white transition hover:bg-ink disabled:cursor-not-allowed disabled:opacity-45 sm:min-h-10 sm:px-4 sm:text-xs"
          >
            {outOfStock ? 'Out of stock' : 'Buy now'}
          </button>

          <button
            type="button"
            disabled={outOfStock}
            onClick={() => addItem(cartPayload)}
            aria-label={outOfStock ? `${product.name} out of stock` : `Add ${product.name} to bag`}
            className="inline-grid size-8 shrink-0 place-items-center rounded-full bg-honey text-ink transition hover:bg-[#ffdc4b] disabled:cursor-not-allowed disabled:opacity-45 sm:size-10"
          >
            <ShoppingBag size={15} className="sm:size-4" />
          </button>
        </div>
      </div>
    </motion.article>
  )
}
