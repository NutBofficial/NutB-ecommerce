'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { AdminShell } from '@/components/admin/AdminShell'
import { rupees } from '@/components/common/FigmaArtwork'
import { getAdminCache, setAdminCache } from '@/lib/admin/client-cache'

interface DashboardData {
  totalRevenue: number
  totalOrders: number
  pendingOrders: number
  paidOrders: number
  failedPayments: number
  whatsappOrders: number
  razorpayOrders: number
  totalCustomers: number
  totalProducts: number
  lowStockCount: number
  recentOrders: Array<{
    id: number
    order_reference: string
    customer_name: string
    payment_method: string
    payment_status: string
    order_status: string
    grand_total: number
    created_at: string
  }>
  revenueByDay: Array<{ day: string; orders_count: number; revenue: number }>
}

export default function AdminDashboardPage() {
  const [data, setData] = useState<DashboardData | null>(() =>
    getAdminCache<DashboardData>('admin:dashboard')
  )
  const [error, setError] = useState('')

  useEffect(() => {
    fetch('/api/admin/dashboard')
      .then((r) => r.json())
      .then((d) => {
        if (d.error) setError(d.error)
        else {
          setData(d)
          setAdminCache('admin:dashboard', d)
        }
      })
      .catch(() => {
        if (!getAdminCache('admin:dashboard')) setError('Failed to load dashboard metrics')
      })
  }, [])

  const maxDayRevenue = Math.max(1, ...(data?.revenueByDay.map((d) => Number(d.revenue)) || [1]))

  return (
    <AdminShell title="Dashboard">
      {error && (
        <div className="mb-6 rounded-xl border border-red-300 bg-red-50 p-4 text-sm font-bold text-red-900">
          {error}
        </div>
      )}

      {!data ? (
        <p className="text-sm font-bold text-[#514d67]">Loading TiDB analytics...</p>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            {[
              { label: 'Total Revenue', value: rupees(data.totalRevenue), accent: 'bg-honey' },
              { label: 'Total Orders', value: data.totalOrders, accent: 'bg-white' },
              { label: 'Pending Orders', value: data.pendingOrders, accent: 'bg-white' },
              { label: 'Customers', value: data.totalCustomers, accent: 'bg-white' },
              { label: 'Low Stock Alerts', value: data.lowStockCount, accent: data.lowStockCount > 0 ? 'bg-red-100' : 'bg-white' },
            ].map((card) => (
              <div key={card.label} className={`rounded-2xl border border-ink/10 p-5 shadow-sm ${card.accent}`}>
                <p className="text-xs font-extrabold uppercase tracking-wider text-[#514d67]">
                  {card.label}
                </p>
                <p className="mt-2 font-display text-3xl font-extrabold text-ink">{card.value}</p>
              </div>
            ))}
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-2xl border border-ink/10 bg-white p-4">
              <p className="text-xs font-bold text-[#514d67]">Razorpay Orders</p>
              <p className="mt-1 text-2xl font-extrabold text-cobalt">{data.razorpayOrders}</p>
            </div>
            <div className="rounded-2xl border border-ink/10 bg-white p-4">
              <p className="text-xs font-bold text-[#514d67]">WhatsApp Orders</p>
              <p className="mt-1 text-2xl font-extrabold text-emerald-700">{data.whatsappOrders}</p>
            </div>
            <div className="rounded-2xl border border-ink/10 bg-white p-4">
              <p className="text-xs font-bold text-[#514d67]">Paid Orders</p>
              <p className="mt-1 text-2xl font-extrabold text-emerald-700">{data.paidOrders}</p>
            </div>
            <div className="rounded-2xl border border-ink/10 bg-white p-4">
              <p className="text-xs font-bold text-[#514d67]">Failed Payments</p>
              <p className="mt-1 text-2xl font-extrabold text-red-600">{data.failedPayments}</p>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-2">
            <div className="rounded-2xl border border-ink/10 bg-white p-5">
              <h2 className="mb-4 text-base font-extrabold">14-Day Paid Revenue</h2>
              {data.revenueByDay.length === 0 ? (
                <p className="text-sm text-[#514d67]">No paid orders in the last 14 days yet.</p>
              ) : (
                <div className="flex h-44 items-end gap-2">
                  {data.revenueByDay.map((d) => {
                    const pct = Math.max(8, Math.round((Number(d.revenue) / maxDayRevenue) * 100))
                    return (
                      <div key={String(d.day)} className="flex flex-1 flex-col items-center gap-1">
                        <div
                          title={`${String(d.day)}: ${rupees(Number(d.revenue))}`}
                          className="w-full rounded-t-md bg-cobalt transition-all"
                          style={{ height: `${pct}%` }}
                        />
                        <span className="text-[10px] text-[#514d67]">
                          {String(d.day).slice(5, 10)}
                        </span>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            <div className="rounded-2xl border border-ink/10 bg-white p-5">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-base font-extrabold">Recent Orders</h2>
                <Link href="/admin/orders" className="text-xs font-extrabold text-cobalt underline">
                  View all
                </Link>
              </div>
              {data.recentOrders.length === 0 ? (
                <p className="text-sm text-[#514d67]">No orders placed yet.</p>
              ) : (
                <div className="divide-y divide-ink/10 text-sm">
                  {data.recentOrders.map((o) => (
                    <div key={o.id} className="flex items-center justify-between py-2.5">
                      <div>
                        <p className="font-extrabold">{o.order_reference}</p>
                        <p className="text-xs text-[#514d67]">
                          {o.customer_name} · {o.payment_method.toUpperCase()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="font-extrabold">{rupees(Number(o.grand_total))}</p>
                        <span className="text-[11px] font-bold uppercase text-[#514d67]">
                          {o.payment_status} / {o.order_status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </AdminShell>
  )
}
