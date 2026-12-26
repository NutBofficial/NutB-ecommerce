'use client'

import { useEffect, useState } from 'react'
import { AdminShell } from '@/components/admin/AdminShell'
import { rupees } from '@/components/common/FigmaArtwork'

interface PaymentRow {
  id: number
  payment_reference: string
  order_reference: string
  customer_name: string
  gateway: string
  razorpay_payment_id: string | null
  amount: number
  status: string
  created_at: string
}

export default function AdminPaymentsPage() {
  const [payments, setPayments] = useState<PaymentRow[]>([])

  async function load() {
    const res = await fetch('/api/admin/payments')
    const d = await res.json()
    setPayments(d.payments || [])
  }

  useEffect(() => {
    load()
  }, [])

  async function refund(p: PaymentRow) {
    if (!confirm(`Refund ${rupees(Number(p.amount))} for ${p.order_reference}?`)) return
    const res = await fetch('/api/admin/payments/refund', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        paymentId: p.id,
        amount: Number(p.amount),
        reason: 'Admin initiated full refund',
      }),
    })
    if (res.ok) await load()
  }

  return (
    <AdminShell title="Payments">
      <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white p-5">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-ink/15 text-xs uppercase text-[#514d67]">
              <th className="py-2">Payment Ref</th>
              <th className="py-2">Order</th>
              <th className="py-2">Gateway</th>
              <th className="py-2">Amount</th>
              <th className="py-2">Status</th>
              <th className="py-2 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/10">
            {payments.map((p) => (
              <tr key={p.id}>
                <td className="py-3 font-bold">
                  {p.payment_reference}
                  {p.razorpay_payment_id && (
                    <div className="text-xs font-normal text-[#514d67]">{p.razorpay_payment_id}</div>
                  )}
                </td>
                <td className="py-3">{p.order_reference}</td>
                <td className="py-3 uppercase">{p.gateway}</td>
                <td className="py-3 font-extrabold">{rupees(Number(p.amount))}</td>
                <td className="py-3 uppercase font-bold">{p.status}</td>
                <td className="py-3 text-right">
                  {p.status === 'captured' && (
                    <button
                      type="button"
                      onClick={() => refund(p)}
                      className="rounded-full bg-red-600 px-3 py-1 text-xs font-extrabold text-white"
                    >
                      Refund
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  )
}
