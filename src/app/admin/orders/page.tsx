'use client'

import { useEffect, useState } from 'react'
import { CreditCard, MessageCircle, MessageSquare, Printer, Truck } from 'lucide-react'
import { AdminShell } from '@/components/admin/AdminShell'
import { rupees } from '@/components/common/FigmaArtwork'
import { getAdminCache, setAdminCache } from '@/lib/admin/client-cache'

interface OrderRow {
  id: number
  order_reference: string
  customer_name: string
  customer_email: string
  customer_phone: string
  payment_method: 'razorpay' | 'whatsapp' | 'cod'
  payment_status: string
  order_status: string
  grand_total: number
  created_at: string
}

interface WaLog {
  id: number
  order_reference: string | null
  recipient_phone: string
  direction: string
  status: string
  error_message: string | null
  created_at: string
}

export default function AdminOrdersPage() {
  const cached = getAdminCache<{ orders: OrderRow[]; hasMore: boolean; waLogs: WaLog[] }>(
    'admin:orders:1:'
  )
  const [orders, setOrders] = useState<OrderRow[]>(cached?.orders ?? [])
  const [waLogs, setWaLogs] = useState<WaLog[]>(cached?.waLogs ?? [])
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(cached?.hasMore ?? false)
  const [selectedRef, setSelectedRef] = useState<string | null>(null)
  const [carrier, setCarrier] = useState('Delhivery')
  const [trackingNumber, setTrackingNumber] = useState('')

  async function load(targetPage = page) {
    const cacheKey = `admin:orders:${targetPage}:${search}`
    const hit = getAdminCache<{ orders: OrderRow[]; hasMore: boolean; waLogs: WaLog[] }>(cacheKey)
    if (hit) {
      setOrders(hit.orders)
      setHasMore(hit.hasMore)
      setWaLogs(hit.waLogs)
      setPage(targetPage)
    }
    const params = new URLSearchParams({ page: String(targetPage), limit: '50' })
    if (search) params.set('search', search)
    const [oRes, wRes] = await Promise.all([
      fetch(`/api/admin/orders?${params.toString()}`),
      fetch('/api/admin/whatsapp'),
    ])
    const oData = await oRes.json()
    const wData = await wRes.json()
    const nextOrders = oData.orders || []
    const nextHasMore = Boolean(oData.hasMore)
    const nextLogs = wData.logs || []
    setOrders(nextOrders)
    setHasMore(nextHasMore)
    setPage(targetPage)
    setWaLogs(nextLogs)
    setAdminCache(cacheKey, { orders: nextOrders, hasMore: nextHasMore, waLogs: nextLogs })
  }

  useEffect(() => {
    load(1)
  }, [])

  async function updateStatus(reference: string, orderStatus: string, paymentStatus?: string) {
    await fetch(`/api/admin/orders/${reference}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderStatus, paymentStatus }),
    })
    await load()
  }

  async function addShipment(reference: string) {
    if (!trackingNumber.trim()) return
    await fetch(`/api/admin/orders/${reference}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ shipment: { carrier, trackingNumber } }),
    })
    setSelectedRef(null)
    setTrackingNumber('')
    await load()
  }

  const onlineOrders = orders.filter((o) => o.payment_method !== 'whatsapp')
  const whatsappOrders = orders.filter((o) => o.payment_method === 'whatsapp')

  function renderOrderTable(rows: OrderRow[], emptyText: string) {
    if (rows.length === 0) {
      return <p className="py-4 text-sm text-[#514d67]">{emptyText}</p>
    }
    return (
      <table className="w-full text-left text-sm">
        <thead>
          <tr className="border-b border-ink/15 text-xs uppercase text-[#514d67]">
            <th className="py-2">Order Ref</th>
            <th className="py-2">Customer</th>
            <th className="py-2">Payment</th>
            <th className="py-2">Order Status</th>
            <th className="py-2">Total</th>
            <th className="py-2 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-ink/10">
          {rows.map((o) => (
            <tr key={o.id}>
              <td className="py-3 font-extrabold">
                {o.order_reference}
                <div className="text-[11px] font-normal text-[#514d67]">
                  {new Date(o.created_at).toLocaleString()}
                </div>
              </td>
              <td className="py-3">
                <div className="font-bold">{o.customer_name}</div>
                <div className="text-xs text-[#514d67]">{o.customer_phone}</div>
              </td>
              <td className="py-3">
                <span className="text-xs font-extrabold uppercase">{o.payment_status}</span>
              </td>
              <td className="py-3">
                <select
                  value={o.order_status}
                  onChange={(e) => updateStatus(o.order_reference, e.target.value)}
                  className="rounded-lg border border-ink/20 px-2 py-1 text-xs font-bold uppercase"
                >
                  {[
                    'pending',
                    'confirmed',
                    'processing',
                    'packed',
                    'shipped',
                    'delivered',
                    'cancelled',
                  ].map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </td>
              <td className="py-3 font-extrabold">{rupees(Number(o.grand_total))}</td>
              <td className="py-3 text-right">
                <button
                  type="button"
                  onClick={() => setSelectedRef(o.order_reference)}
                  className="mr-2 inline-flex items-center gap-1 text-xs font-extrabold text-cobalt underline"
                >
                  <Truck size={14} /> Ship
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1 text-xs font-bold text-[#514d67]"
                >
                  <Printer size={14} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    )
  }

  return (
    <AdminShell title="Orders & WhatsApp">
      <div className="mb-5 flex flex-wrap gap-2">
        <input
          type="search"
          placeholder="Search order ref, name, email, phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="min-h-10 min-w-[240px] rounded-lg border border-ink/25 bg-white px-3 text-sm"
        />
        <button
          type="button"
          onClick={() => load(1)}
          className="rounded-lg bg-ink px-4 text-xs font-extrabold text-white"
        >
          Search
        </button>
      </div>

      {/* Section 1: Online Payment (Razorpay) Orders */}
      <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white p-5">
        <h2 className="mb-3 flex items-center gap-2 text-base font-extrabold">
          <CreditCard size={17} className="text-cobalt" /> Online Payment Orders (Razorpay · {onlineOrders.length})
        </h2>
        {renderOrderTable(onlineOrders, 'No online Razorpay orders yet.')}
      </div>

      {/* Section 2: WhatsApp Orders */}
      <div className="mt-6 overflow-x-auto rounded-2xl border border-ink/10 bg-white p-5">
        <h2 className="mb-3 flex items-center gap-2 text-base font-extrabold">
          <MessageCircle size={17} className="text-emerald-700" /> WhatsApp Orders ({whatsappOrders.length})
        </h2>
        {renderOrderTable(whatsappOrders, 'No WhatsApp orders yet.')}
      </div>

      {(page > 1 || hasMore) && (
        <div className="mt-4 flex items-center justify-between rounded-2xl border border-ink/10 bg-white px-5 py-3 text-xs font-bold">
          <button
            type="button"
            disabled={page <= 1}
            onClick={() => load(Math.max(1, page - 1))}
            className="rounded-lg border border-ink/20 px-4 py-2 disabled:opacity-40"
          >
            Previous
          </button>
          <span>Page {page}</span>
          <button
            type="button"
            disabled={!hasMore}
            onClick={() => load(page + 1)}
            className="rounded-lg border border-ink/20 px-4 py-2 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}

      {/* WhatsApp Notification Logs */}
      <div className="mt-6 overflow-x-auto rounded-2xl border border-ink/10 bg-white p-5">
        <h2 className="mb-3 flex items-center gap-2 text-base font-extrabold">
          <MessageSquare size={17} className="text-emerald-700" /> WhatsApp Notification Logs ({waLogs.length})
        </h2>
        {waLogs.length === 0 ? (
          <p className="py-2 text-sm text-[#514d67]">No WhatsApp notification logs yet.</p>
        ) : (
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-ink/15 text-xs uppercase text-[#514d67]">
                <th className="py-2">Order</th>
                <th className="py-2">Phone</th>
                <th className="py-2">Direction</th>
                <th className="py-2">Status</th>
                <th className="py-2">Details</th>
                <th className="py-2">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/10">
              {waLogs.map((l) => (
                <tr key={l.id}>
                  <td className="py-2.5 font-bold">{l.order_reference || '—'}</td>
                  <td className="py-2.5">{l.recipient_phone}</td>
                  <td className="py-2.5 text-xs">{l.direction}</td>
                  <td className="py-2.5 font-extrabold uppercase">{l.status}</td>
                  <td className="py-2.5 text-xs text-red-700">{l.error_message || 'Delivered'}</td>
                  <td className="py-2.5 text-xs">{new Date(l.created_at).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {selectedRef && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6">
            <h2 className="text-lg font-extrabold">Add Shipment for {selectedRef}</h2>
            <div className="mt-4 space-y-3">
              <input
                value={carrier}
                onChange={(e) => setCarrier(e.target.value)}
                placeholder="Carrier (e.g. Delhivery, BlueDart)"
                className="min-h-10 w-full rounded-lg border border-ink/25 px-3 text-sm"
              />
              <input
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
                placeholder="Tracking Number"
                className="min-h-10 w-full rounded-lg border border-ink/25 px-3 text-sm"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedRef(null)}
                  className="rounded-lg border border-ink/25 px-4 py-2 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => addShipment(selectedRef)}
                  className="rounded-lg bg-cobalt px-4 py-2 text-xs font-extrabold text-white"
                >
                  Mark Shipped & Notify
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  )
}
