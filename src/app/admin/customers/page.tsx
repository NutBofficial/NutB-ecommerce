'use client'

import { useEffect, useState } from 'react'
import { AdminShell } from '@/components/admin/AdminShell'
import { rupees } from '@/components/common/FigmaArtwork'

interface CustomerRow {
  id: number
  name: string
  email: string
  phone: string | null
  order_count: number
  total_spent: number
  created_at: string
}

export default function AdminCustomersPage() {
  const [customers, setCustomers] = useState<CustomerRow[]>([])
  const [search, setSearch] = useState('')

  async function load() {
    const res = await fetch(`/api/admin/customers?search=${encodeURIComponent(search)}`)
    const d = await res.json()
    setCustomers(d.customers || [])
  }

  useEffect(() => {
    load()
  }, [])

  return (
    <AdminShell title="Customers">
      <div className="mb-4 flex gap-2">
        <input
          type="search"
          placeholder="Search customer name, email, phone..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="min-h-10 rounded-lg border border-ink/25 bg-white px-3 text-sm"
        />
        <button
          type="button"
          onClick={load}
          className="rounded-lg bg-ink px-4 text-xs font-extrabold text-white"
        >
          Search
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white p-5">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-ink/15 text-xs uppercase text-[#514d67]">
              <th className="py-2">Name</th>
              <th className="py-2">Email</th>
              <th className="py-2">Phone</th>
              <th className="py-2">Orders</th>
              <th className="py-2">Total Spent</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/10">
            {customers.map((c) => (
              <tr key={c.id}>
                <td className="py-3 font-bold">{c.name}</td>
                <td className="py-3">{c.email}</td>
                <td className="py-3">{c.phone || '—'}</td>
                <td className="py-3">{c.order_count}</td>
                <td className="py-3 font-extrabold">{rupees(Number(c.total_spent))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminShell>
  )
}
