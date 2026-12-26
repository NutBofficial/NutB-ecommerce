'use client'

import { motion } from 'framer-motion'
import { useState } from 'react'
import { ArrowLeft, ArrowRight } from 'lucide-react'
import { stagger } from '@/lib/ui/styles'
import { ProductCard } from '@/components/products/ProductCard'
import type { ProductDTO } from '@/types'

export function ProductShowcaseGrid({ products }: { products: ProductDTO[] }) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [touchStartX, setTouchStartX] = useState<number | null>(null)

  function goTo(nextIndex: number) {
    if (nextIndex < 0 || nextIndex >= products.length) return
    setActiveIndex(nextIndex)
  }

  return (
    <>
      {/* Mobile single-card horizontal slide carousel (no fade) */}
      {products.length > 0 && (
        <div
          className="relative touch-pan-y sm:hidden"
          onTouchStart={(e) => setTouchStartX(e.touches[0]?.clientX ?? null)}
          onTouchEnd={(e) => {
            if (touchStartX === null) return
            const endX = e.changedTouches[0]?.clientX ?? touchStartX
            const diff = touchStartX - endX
            if (diff > 40) goTo(activeIndex + 1)
            else if (diff < -40) goTo(activeIndex - 1)
            setTouchStartX(null)
          }}
        >
          <div className="overflow-hidden py-1">
            <motion.div
              animate={{ x: `-${activeIndex * 100}%` }}
              transition={{ type: 'spring', stiffness: 280, damping: 32 }}
              className="flex will-change-transform"
            >
              {products.map((p) => (
                <div key={p.id} className="w-full shrink-0 px-0.5">
                  <ProductCard product={p} />
                </div>
              ))}
            </motion.div>
          </div>

          {activeIndex > 0 && (
            <button
              type="button"
              onClick={() => goTo(activeIndex - 1)}
              aria-label="Previous product"
              className="absolute top-1/2 -left-5 z-20 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-ink/15 bg-cream text-ink shadow-lg transition hover:bg-white"
            >
              <ArrowLeft size={19} />
            </button>
          )}

          {activeIndex < products.length - 1 && (
            <button
              type="button"
              onClick={() => goTo(activeIndex + 1)}
              aria-label="Next product"
              className="absolute top-1/2 -right-5 z-20 grid size-11 -translate-y-1/2 place-items-center rounded-full border border-ink/15 bg-cream text-ink shadow-lg transition hover:bg-white"
            >
              <ArrowRight size={19} />
            </button>
          )}
        </div>
      )}

      {/* Desktop & tablet grid */}
      <div className="hidden gap-4 text-ink sm:grid sm:grid-cols-2 lg:grid-cols-3">
        {products.map((p) => (
          <div key={p.id} className={stagger}>
            <ProductCard product={p} />
          </div>
        ))}
      </div>
    </>
  )
}
