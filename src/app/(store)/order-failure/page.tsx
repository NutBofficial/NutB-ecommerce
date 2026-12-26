import Link from 'next/link'
import { AlertTriangle, ArrowRight } from 'lucide-react'
import {
  blueButton,
  display,
  eyebrow,
  wrap,
} from '@/lib/ui/styles'
import { SparkSvg } from '@/components/common/FigmaArtwork'

export default async function OrderFailurePage({
  searchParams,
}: {
  searchParams: Promise<{ ref?: string; reason?: string }>
}) {
  const { ref, reason } = await searchParams

  return (
    <section className={`${wrap} min-h-[65vh] pt-23 pb-20`}>
      <p className={`${eyebrow} text-honey`}>
        Payment incomplete
      </p>
      <h1 className={`${display} mt-2 mb-7 text-6xl sm:text-8xl`}>Payment failed.</h1>

      <div className="max-w-xl rounded-2xl bg-white p-6 text-ink sm:p-8">
        <div className="mb-4 grid size-12 place-items-center rounded-full bg-red-100 text-red-700">
          <AlertTriangle size={24} />
        </div>
        <p className="text-base font-bold">
          We couldn’t complete your payment{ref ? ` for order ${ref}` : ''}.
        </p>
        {reason && (
          <p className="mt-2 text-sm text-[#514d67]">Reason: {decodeURIComponent(reason)}</p>
        )}
        <p className="mt-3 text-sm text-[#514d67]">
          No amount was captured. You can retry checkout or place your order via WhatsApp.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/checkout" className={blueButton}>
            Return to checkout <ArrowRight size={18} />
          </Link>
          <Link
            href="/shop"
            className="inline-flex min-h-12 items-center rounded-full border border-ink/30 px-5 text-sm font-extrabold"
          >
            Back to shop
          </Link>
        </div>
      </div>
    </section>
  )
}
