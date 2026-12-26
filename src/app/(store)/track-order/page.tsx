'use client'

import { Suspense, useEffect, useState, type FormEvent } from 'react'
import { useSearchParams } from 'next/navigation'
import { Package, Search } from 'lucide-react'
import {
  blueButton,
  display,
  eyebrow,
  rupees,
  SparkSvg,
  wrap,
} from '@/components/common/FigmaArtwork'

interface TrackedOrder {
  order: {
    order_reference: string
    customer_name: string
    order_status: string
    payment_method: string
    payment_status: string
    grand_total: number
    shipping_city: string
    shipping_state: string
    shipping_pincode: string
    created_at: string
  }
  items: Array<{ id: number; product_name: string; quantity: number; line_total: number }>
  history: Array<{ id: number; status: string; note: string; created_at: string }>
  shipments: Array<{ id: number; carrier: string; tracking_number: string; tracking_url: string | null }>
}

function TrackOrderInner() {
  const params = useSearchParams()
  const [reference, setReference] = useState(params.get('ref') || '')
  const [verifier, setVerifier] = useState(params.get('token') || '')
  const [result, setResult] = useState<TrackedOrder | null>(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function lookup(ref: string, ver: string) {
    if (!ref || !ver) return
    setLoading(true)
    setError('')
    try {
      const res = await fetch(
        `/api/orders/track?reference=${encodeURIComponent(ref)}&verifier=${encodeURIComponent(ver)}`
      )
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Order not found')
        setResult(null)
      } else {
        setResult(data)
      }
    } catch {
      setError('Unable to track order right now.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    const r = params.get('ref')
    const t = params.get('token')
    if (r && t) lookup(r, t)
  }, [params])

  function onSubmit(e: FormEvent) {
    e.preventDefault()
    lookup(reference.trim(), verifier.trim())
  }

  return (
    <section className={`${wrap} min-h-[70vh] pt-23 pb-20`}>
      <p className={`${eyebrow} text-honey`}>
         Live order status
      </p>
      <h1 className={`${display} mt-2 mb-7 text-6xl sm:text-8xl`}>Track order.</h1>

      <form
        onSubmit={onSubmit}
        className="max-w-2xl space-y-4 rounded-2xl bg-white p-6 text-ink sm:p-8"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-bold">
            Order Reference *
            <input
              required
              type="text"
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              placeholder="NUTB-261225-XXXXXX"
              className="mt-1 block min-h-12 w-full rounded-lg border border-ink/30 px-3 font-normal uppercase"
            />
          </label>
          <label className="block text-sm font-bold">
            Email or Tracking Token *
            <input
              required
              type="text"
              value={verifier}
              onChange={(e) => setVerifier(e.target.value)}
              placeholder="asha@example.com"
              className="mt-1 block min-h-12 w-full rounded-lg border border-ink/30 px-3 font-normal"
            />
          </label>
        </div>
        <button type="submit" disabled={loading} className={blueButton}>
          <Search size={18} /> {loading ? 'Checking...' : 'Track order'}
        </button>
        {error && <p className="text-sm font-bold text-red-700">{error}</p>}
      </form>

      {result && (
        <div className="mt-6 max-w-2xl rounded-2xl bg-white p-6 text-ink sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink/15 pb-4">
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-cobalt">
                {result.order.order_reference}
              </p>
              <h2 className="text-2xl font-extrabold">
                Status: {result.order.order_status.toUpperCase()}
              </h2>
            </div>
            <span className="rounded-full bg-honey px-3 py-1 text-xs font-extrabold uppercase">
              Payment: {result.order.payment_status}
            </span>
          </div>

          <div className="mt-4 space-y-1 text-sm">
            {result.items.map((item) => (
              <div key={item.id} className="flex justify-between">
                <span>
                  {item.product_name} × {item.quantity}
                </span>
                <strong>{rupees(Number(item.line_total))}</strong>
              </div>
            ))}
            <div className="flex justify-between border-t border-ink/15 pt-2 font-extrabold">
              <span>Total</span>
              <span>{rupees(Number(result.order.grand_total))}</span>
            </div>
          </div>

          {result.shipments.length > 0 && (
            <div className="mt-5 rounded-xl bg-cream p-4 text-sm">
              <p className="flex items-center gap-2 font-extrabold">
                <Package size={16} className="text-cobalt" /> Shipment Tracking
              </p>
              {result.shipments.map((s) => (
                <p key={s.id} className="mt-1">
                  {s.carrier}: <strong>{s.tracking_number}</strong>
                </p>
              ))}
            </div>
          )}

          <div className="mt-5 space-y-2 border-t border-ink/15 pt-4 text-sm">
            <p className="font-extrabold">Timeline</p>
            {result.history.map((h) => (
              <div key={h.id} className="flex justify-between gap-4 text-xs text-[#514d67]">
                <span>
                  <strong className="text-ink uppercase">{h.status}</strong> — {h.note}
                </span>
                <span>{new Date(h.created_at).toLocaleDateString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}

export default function TrackOrderPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center">Loading order tracker...</div>}>
      <TrackOrderInner />
    </Suspense>
  )
}
