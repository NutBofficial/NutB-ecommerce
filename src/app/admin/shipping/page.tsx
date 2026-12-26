'use client'

import { useEffect, useState } from 'react'
import { AdminShell } from '@/components/admin/AdminShell'

export default function AdminShippingPage() {
  const [methods, setMethods] = useState<
    Array<{
      id: number
      name: string
      code: string
      flat_rate: number
      free_shipping_threshold: number | null
      estimated_days: string
      is_active: number
    }>
  >([])
  const [savedMsg, setSavedMsg] = useState('')

  async function load() {
    const r = await fetch('/api/admin/cms?section=shipping')
    const d = await r.json()
    setMethods(d.methods || [])
  }
  useEffect(() => {
    load()
  }, [])

  async function save(m: (typeof methods)[number]) {
    const res = await fetch('/api/admin/cms', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ section: 'shipping', ...m, is_active: Boolean(m.is_active) }),
    })
    if (res.ok) {
      setSavedMsg(`Updated delivery fee for ${m.name}!`)
      setTimeout(() => setSavedMsg(''), 2500)
    }
    await load()
  }

  return (
    <AdminShell title="Shipping & Delivery Fee">
      {savedMsg && (
        <div className="mb-4 rounded-xl bg-emerald-50 p-3 text-sm font-bold text-emerald-900">
          {savedMsg}
        </div>
      )}
      <div className="space-y-4">
        {methods.map((m) => (
          <div
            key={m.id}
            className="grid gap-3 rounded-2xl border border-ink/10 bg-white p-5 sm:grid-cols-5 sm:items-end"
          >
            <div>
              <p className="text-xs font-bold text-[#514d67]">Method</p>
              <p className="font-extrabold">{m.name}</p>
            </div>
            <label className="text-xs font-bold">
              Delivery Fee (₹)
              <input
                type="number"
                value={m.flat_rate}
                onChange={(e) =>
                  setMethods((p) =>
                    p.map((x) => (x.id === m.id ? { ...x, flat_rate: Number(e.target.value) } : x))
                  )
                }
                className="mt-1 block min-h-10 w-full rounded-lg border border-ink/25 px-3 text-sm"
              />
            </label>
            <label className="text-xs font-bold">
              Free Delivery Above (₹)
              <input
                type="number"
                value={m.free_shipping_threshold ?? 699}
                onChange={(e) =>
                  setMethods((p) =>
                    p.map((x) =>
                      x.id === m.id ? { ...x, free_shipping_threshold: Number(e.target.value) } : x
                    )
                  )
                }
                className="mt-1 block min-h-10 w-full rounded-lg border border-ink/25 px-3 text-sm"
              />
            </label>
            <label className="text-xs font-bold">
              Estimated Delivery
              <input
                type="text"
                value={m.estimated_days}
                onChange={(e) =>
                  setMethods((p) =>
                    p.map((x) => (x.id === m.id ? { ...x, estimated_days: e.target.value } : x))
                  )
                }
                className="mt-1 block min-h-10 w-full rounded-lg border border-ink/25 px-3 text-sm"
              />
            </label>
            <button
              type="button"
              onClick={() => save(m)}
              className="min-h-10 rounded-full bg-cobalt px-5 text-xs font-extrabold text-white"
            >
              Save
            </button>
          </div>
        ))}
      </div>
    </AdminShell>
  )
}
