'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { AdminShell } from '@/components/admin/AdminShell'

interface Coupon {
  id: number
  code: string
  description: string | null
  discount_type: 'percentage' | 'fixed'
  discount_value: number
  min_order_amount: number
  used_count: number
  is_active: number
}

export default function AdminCouponsPage() {
  const [coupons, setCoupons] = useState<Coupon[]>([])
  const [code, setCode] = useState('')
  const [discountType, setDiscountType] = useState<'percentage' | 'fixed'>('percentage')
  const [discountValue, setDiscountValue] = useState(10)
  const [minOrder, setMinOrder] = useState(500)

  async function load() {
    const res = await fetch('/api/admin/coupons')
    const d = await res.json()
    setCoupons(d.coupons || [])
  }

  useEffect(() => {
    load()
  }, [])

  async function create(e: FormEvent) {
    e.preventDefault()
    await fetch('/api/admin/coupons', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code,
        discount_type: discountType,
        discount_value: Number(discountValue),
        min_order_amount: Number(minOrder),
      }),
    })
    setCode('')
    await load()
  }

  async function remove(id: number) {
    await fetch(`/api/admin/coupons?id=${id}`, { method: 'DELETE' })
    await load()
  }

  return (
    <AdminShell title="Coupons">
      <div className="grid gap-6 lg:grid-cols-[1.2fr_.8fr]">
        <div className="rounded-2xl border border-ink/10 bg-white p-5">
          <h2 className="mb-4 text-base font-extrabold">Coupons ({coupons.length})</h2>
          <div className="divide-y divide-ink/10 text-sm">
            {coupons.map((c) => (
              <div key={c.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-extrabold">{c.code}</p>
                  <p className="text-xs text-[#514d67]">
                    {c.discount_type === 'percentage' ? `${c.discount_value}% off` : `₹${c.discount_value} off`} · Min ₹
                    {c.min_order_amount} · Used {c.used_count}x
                  </p>
                </div>
                <button type="button" onClick={() => remove(c.id)} className="text-red-600">
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={create} className="space-y-3 rounded-2xl border border-ink/10 bg-white p-5">
          <h2 className="text-base font-extrabold">Create Coupon</h2>
          <input
            required
            placeholder="Code (e.g. GOLDEN15)"
            value={code}
            onChange={(e) => setCode(e.target.value.toUpperCase())}
            className="min-h-10 w-full rounded-lg border border-ink/25 px-3 text-sm uppercase"
          />
          <select
            value={discountType}
            onChange={(e) => setDiscountType(e.target.value as 'percentage' | 'fixed')}
            className="min-h-10 w-full rounded-lg border border-ink/25 px-3 text-sm"
          >
            <option value="percentage">Percentage (%)</option>
            <option value="fixed">Fixed Amount (₹)</option>
          </select>
          <div className="grid grid-cols-2 gap-2">
            <input
              required
              type="number"
              placeholder="Discount Value"
              value={discountValue}
              onChange={(e) => setDiscountValue(Number(e.target.value))}
              className="min-h-10 rounded-lg border border-ink/25 px-3 text-sm"
            />
            <input
              required
              type="number"
              placeholder="Min Order ₹"
              value={minOrder}
              onChange={(e) => setMinOrder(Number(e.target.value))}
              className="min-h-10 rounded-lg border border-ink/25 px-3 text-sm"
            />
          </div>
          <button
            type="submit"
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-cobalt text-sm font-extrabold text-white"
          >
            <Plus size={17} /> Create Coupon
          </button>
        </form>
      </div>
    </AdminShell>
  )
}
