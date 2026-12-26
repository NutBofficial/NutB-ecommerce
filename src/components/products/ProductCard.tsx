'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { Heart, Plus } from 'lucide-react'
import { iconButton, ProductArt, rupees } from '@/components/common/FigmaArtwork'
import { useStore } from '@/components/common/StoreProvider'
import type { ProductDTO } from '@/types'

export function ProductCard({ product }: { product: ProductDTO }) {
  const { addItem, wishlistIds, toggleWishlist } = useStore()
  const primaryImage = product.images[0]?.image_url || '/images/jar.webp'
  const defaultVariant = product.variants.find((v) => v.is_default) || product.variants[0] || null
  const inWishlist = wishlistIds.includes(product.id)
  const outOfStock = product.stock_quantity <= 0

  return (
    <motion.article
      whileHover={{ y: -4 }}
      transition={{ duration: 0.2 }}
      className="group relative min-w-0 overflow-hidden rounded-[1.15rem] border border-ink/12 bg-white p-0 text-ink transition hover:shadow-lg sm:rounded-[1.45rem] sm:p-3"
    >
      <button
        type="button"
        onClick={() => toggleWishlist(product.id, product.name)}
        aria-label={inWishlist ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
        className="absolute top-2 right-2 z-20 grid size-7 place-items-center rounded-full bg-cream/90 text-ink shadow-sm transition hover:scale-110 sm:top-6 sm:right-6 sm:size-9"
      >
        <Heart
          size={14}
          className={`${inWishlist ? 'fill-cobalt text-cobalt' : 'text-ink'} sm:size-[17px]`}
        />
      </button>

      <Link href={`/product/${product.slug}`} className="block sm:rounded-[1.15rem]">
        <ProductArt
          slug={product.slug}
          name={product.name}
          tag={product.badge_tag}
          color={product.card_bg_color}
          imageUrl={primaryImage}
        />
      </Link>

      <div className="flex items-end justify-between gap-1.5 px-2.5 pt-2.5 pb-2.5 sm:gap-2 sm:px-2 sm:pt-4 sm:pb-2">
        <div className="min-w-0 flex-1">
          <Link
            href={`/product/${product.slug}`}
            className="block truncate text-sm leading-tight font-extrabold hover:underline sm:text-lg"
          >
            {product.name}
          </Link>
          <p className="mt-0.5 truncate text-xs text-[#514d67] sm:mt-1 sm:text-sm">
            {product.short_size_label || product.category_name}
          </p>
          <p className="mt-1 flex items-center gap-1.5 text-sm font-extrabold sm:mt-2 sm:gap-2 sm:text-base">
            {rupees(product.price)}
            {product.compare_at_price && product.compare_at_price > product.price && (
              <del className="text-xs font-medium text-[#514d67] sm:text-sm">
                {rupees(product.compare_at_price)}
              </del>
            )}
          </p>
        </div>

        <button
          type="button"
          disabled={outOfStock}
          onClick={() =>
            addItem({
              productId: product.id,
              variantId: defaultVariant?.id ?? null,
              slug: product.slug,
              name: product.name,
              variantName: defaultVariant?.name || product.short_size_label,
              price: product.price,
              compareAtPrice: product.compare_at_price,
              cardBgColor: product.card_bg_color,
              imageUrl: primaryImage,
            })
          }
          aria-label={outOfStock ? `${product.name} out of stock` : `Add ${product.name} to bag`}
          className="inline-grid size-8 shrink-0 place-items-center rounded-full bg-honey transition hover:bg-[#ffdc4b] disabled:cursor-not-allowed disabled:opacity-45 sm:size-11"
        >
          <Plus size={17} />
        </button>
      </div>
    </motion.article>
  )
}
