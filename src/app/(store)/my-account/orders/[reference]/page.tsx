import Link from 'next/link'
import { notFound, redirect } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import { display, eyebrow, rupees, wrap } from '@/lib/ui/styles'
import { SparkSvg } from '@/components/common/FigmaArtwork'
import { getCustomerSession } from '@/lib/auth/session'
import { findOrderByReference } from '@/repositories/order.repository'

export const dynamic = 'force-dynamic'

export default async function CustomerOrderDetailPage({
  params,
}: {
  params: Promise<{ reference: string }>
}) {
  const session = await getCustomerSession()
  if (!session) redirect('/login')

  const { reference } = await params
  const data = await findOrderByReference(reference)
  if (!data || data.order.user_id !== session.sub) {
    notFound()
  }

  const { order, items, shipments } = data

  return (
    <section className={`${wrap} min-h-[70vh] pt-23 pb-20`}>
      <Link
        href="/my-account"
        className="mb-4 inline-flex items-center gap-2 text-sm font-extrabold text-honey hover:underline"
      >
        <ArrowLeft size={17} /> Back to My Account
      </Link>
      <p className={`${eyebrow} text-honey`}>
         Order {order.order_reference}
      </p>
      <h1 className={`${display} mt-2 mb-7 text-5xl sm:text-7xl`}>Order details.</h1>

      <div className="max-w-3xl space-y-6 rounded-2xl bg-white p-6 text-ink sm:p-8">
        <div className="flex flex-wrap justify-between gap-4 border-b border-ink/15 pb-4 text-sm">
          <div>
            <p className="font-extrabold">Delivery address</p>
            <p>{order.customer_name}</p>
            <p>{order.shipping_address_line1}</p>
            <p>
              {order.shipping_city}, {order.shipping_state} - {order.shipping_pincode}
            </p>
          </div>
          <div className="text-right">
            <p className="font-extrabold uppercase">Status: {order.order_status}</p>
            <p>Payment: {order.payment_method.toUpperCase()} ({order.payment_status})</p>
          </div>
        </div>

        <div className="space-y-2 text-sm">
          {items.map((item) => (
            <div key={String(item.id)} className="flex justify-between">
              <span>
                {String(item.product_name)} × {Number(item.quantity)}
              </span>
              <strong>{rupees(Number(item.line_total))}</strong>
            </div>
          ))}
          <div className="flex justify-between border-t border-ink/15 pt-3 text-base font-extrabold">
            <span>Grand Total</span>
            <span>{rupees(Number(order.grand_total))}</span>
          </div>
        </div>

        {shipments.length > 0 && (
          <div className="rounded-xl bg-cream p-4 text-sm">
            <p className="font-extrabold">Shipment</p>
            {shipments.map((s) => (
              <p key={String(s.id)}>
                {String(s.carrier)} — Tracking: <strong>{String(s.tracking_number)}</strong>
              </p>
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
