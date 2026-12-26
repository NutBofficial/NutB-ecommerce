import type { Metadata } from 'next'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { eyebrow, goldButton, sectionTitle, wrap } from '@/lib/ui/styles'
import { SparkSvg } from '@/components/common/FigmaArtwork'
import { FaqList } from '@/components/home/HomeSections'

export const metadata: Metadata = {
  title: 'FAQs',
  description: 'Frequently asked questions about NUTB honey-infused nuts and seeds, storage, and orders.',
  alternates: { canonical: '/faq' },
}

export default function FaqPage() {
  return (
    <section className="bg-[#0824a2] text-white">
      <div
        className={`${wrap} grid min-h-[70vh] gap-8 pt-20 pb-24 md:grid-cols-[.85fr_1.15fr] md:items-start md:gap-12 md:pt-28`}
      >
        <div>
          <p className={`${eyebrow} mb-3 text-honey`}>
           The sweet details
          </p>
          <h1 className={sectionTitle}>FAQs.</h1>
          <p className="mt-4 max-w-sm leading-relaxed text-[#eef1ff]">
            Everything you need to know about our honey-infused nuts, storage, and ordering.
          </p>
          <Link href="/shop" className={`${goldButton} mt-6`}>
            Shop the crunch <ArrowRight size={18} />
          </Link>
        </div>
        <div>
          <FaqList />
        </div>
      </div>
    </section>
  )
}
