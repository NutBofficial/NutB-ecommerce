'use client'

import { stagger } from '@/lib/ui/styles'
import { ProductCard } from '@/components/products/ProductCard'
import type { ProductDTO } from '@/types'

export function ProductShowcaseGrid({ products }: { products: ProductDTO[] }) {
  return (
    <div className="grid grid-cols-2 gap-2.5 text-ink sm:gap-4 lg:grid-cols-3">
      {products.map((p) => (
        <div key={p.id} className={stagger}>
          <ProductCard product={p} />
        </div>
      ))}
    </div>
  )
}
