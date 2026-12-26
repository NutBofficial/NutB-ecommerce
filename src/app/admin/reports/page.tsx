'use client'

import { useEffect, useState } from 'react'
import { AdminShell } from '@/components/admin/AdminShell'
import { rupees } from '@/components/common/FigmaArtwork'

export default function AdminReportsPage() {
  const [data, setData] = useState<{
    totalRevenue: number
    totalOrders: number
    razorpayOrders: number
    whatsappOrders: number
    paidOrders: number
    failedPayments: number
    revenueByDay: Array<{ day: string; orders_count: number; revenue: number }>
  } | null>(null)

  useEffect(() => {
    fetch('/api/admin/dashboard').then((r) => r.json()).then(setData)
  }, [])

  return (
    <AdminShell title="Sales & Analytics Reports">
      {!data ? (
        <p className="text-sm text-[#514d67]">Loading report data...</p>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-ink/10 bg-white p-5">
              <p className="text-xs font-bold uppercase text-[#514d67]">Paid Revenue</p>
              <p className="mt-1 font-display text-3xl font-extrabold">{rupees(data.totalRevenue)}</p>
            </div>
            <div className="rounded-2xl border border-ink/10 bg-white p-5">
              <p className="text-xs font-bold uppercase text-[#514d67]">Razorpay vs WhatsApp</p>
              <p className="mt-1 text-lg font-extrabold">
                {data.razorpayOrders} Razorpay · {data.whatsappOrders} WhatsApp
              </p>
            </div>
            <div className="rounded-2xl border border-ink/10 bg-white p-5">
              <p className="text-xs font-bold uppercase text-[#514d67]">Conversion Health</p>
              <p className="mt-1 text-lg font-extrabold">
                {data.paidOrders} Paid · {data.failedPayments} Failed
              </p>
            </div>
          </div>

          <div className="rounded-2xl border border-ink/10 bg-white p-5">
            <h2 className="mb-3 text-base font-extrabold">Daily Breakdown (Last 14 Days)</h2>
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-ink/15 text-xs uppercase text-[#514d67]">
                  <th className="py-2">Date</th>
                  <th className="py-2">Orders</th>
                  <th className="py-2">Paid Revenue</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink/10">
                {data.revenueByDay.map((row) => (
                  <tr key={String(row.day)}>
                    <td className="py-2 font-bold">{String(row.day).slice(0, 10)}</td>
                    <td className="py-2">{row.orders_count}</td>
                    <td className="py-2 font-extrabold">{rupees(Number(row.revenue))}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </AdminShell>
  )
}
