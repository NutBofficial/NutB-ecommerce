import Link from 'next/link'
import { ArrowRight, Check, Package } from 'lucide-react'
import {
  blueButton,
  display,
  eyebrow,
  rupees,
  wrap,
} from '@/lib/ui/styles'
import { SparkSvg } from '@/components/common/FigmaArtwork'
import { findOrderByReference } from '@/repositories/order.repository'

export const dynamic = 'force-dynamic'

export default async function OrderSuccessPage({
  params,
  searchParams,
}: {
  params: Promise<{ reference: string }>
  searchParams: Promise<{ token?: string; method?: string }>
}) {
  const { reference } = await params
  const { token, method } = await searchParams
  const details = await findOrderByReference(reference).catch(() => null)

  return (
    <section className={`${wrap} min-h-[70vh] pt-23 pb-20`}>
      <p className={`${eyebrow} text-honey`}>
       Order received
      </p>
      <h1 className={`${display} mt-2 mb-7 text-6xl sm:text-8xl`}>You’re all set.</h1>

      <div className="max-w-2xl rounded-2xl border border-ink/15 bg-white p-6 text-ink sm:p-8">
        <div className="mb-4 grid size-12 place-items-center rounded-full bg-honey text-ink">
          <Check size={24} />
        </div>
        <h2 className="text-2xl font-extrabold">
          {method === 'whatsapp'
            ? 'WhatsApp Order Recorded!'
            : 'Thank you for your NUTB order!'}
        </h2>
        <p className="mt-2 text-sm leading-relaxed text-[#514d67]">
          Order Reference: <strong className="text-ink">{reference}</strong>
        </p>
        {token && (
          <p className="mt-1 text-xs text-[#514d67]">
            Tracking Token: <code className="rounded bg-cream px-1.5 py-0.5 font-mono">{token}</code>
          </p>
        )}

        {details && (
          <div className="mt-6 border-t border-ink/15 pt-4">
            <p className="mb-2 text-sm font-extrabold">Items ordered</p>
            <div className="space-y-1.5 text-sm">
              {details.items.map((item) => (
                <div key={String(item.id)} className="flex justify-between">
                  <span>
                    {String(item.product_name)} × {Number(item.quantity)}
                  </span>
                  <strong>{rupees(Number(item.line_total))}</strong>
                </div>
              ))}
            </div>
            <div className="mt-4 flex justify-between border-t border-ink/15 pt-3 text-base font-extrabold">
              <span>Grand Total</span>
              <span>{rupees(Number(details.order.grand_total))}</span>
            </div>
          </div>
        )}

        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/shop" className={blueButton}>
            Back to the shop <ArrowRight size={18} />
          </Link>
          <Link
            href={`/track-order?ref=${encodeURIComponent(reference)}${token ? `&token=${encodeURIComponent(token)}` : ''}`}
            className="inline-flex min-h-12 items-center gap-2 rounded-full border border-ink/30 px-5 text-sm font-extrabold text-ink hover:bg-honey"
          >
            <Package size={18} /> Track order
          </Link>
        </div>
      </div>
    </section>
  )
}
