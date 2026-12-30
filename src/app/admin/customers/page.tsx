'use client'

import { useEffect, useState } from 'react'
import { AdminShell } from '@/components/admin/AdminShell'
import { rupees } from '@/components/common/FigmaArtwork'
import { getAdminCache, setAdminCache } from '@/lib/admin/client-cache'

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
  const cached = getAdminCache<{ customers: CustomerRow[]; hasMore: boolean }>('admin:customers:1:')
  const [customers, setCustomers] = useState<CustomerRow[]>(cached?.customers ?? [])
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(cached?.hasMore ?? false)

  async function load(targetPage = page) {
    const cacheKey = `admin:customers:${targetPage}:${search}`
    const hit = getAdminCache<{ customers: CustomerRow[]; hasMore: boolean }>(cacheKey)
    if (hit) {
      setCustomers(hit.customers)
      setHasMore(hit.hasMore)
      setPage(targetPage)
    }
    const res = await fetch(
      `/api/admin/customers?search=${encodeURIComponent(search)}&page=${targetPage}&limit=50`
    )
    const d = await res.json()
    const nextCustomers = d.customers || []
    const nextHasMore = Boolean(d.hasMore)
    setCustomers(nextCustomers)
    setHasMore(nextHasMore)
    setPage(targetPage)
    setAdminCache(cacheKey, { customers: nextCustomers, hasMore: nextHasMore })
  }

  useEffect(() => {
    load(1)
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
          onClick={() => load(1)}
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
        {(page > 1 || hasMore) && (
          <div className="mt-4 flex items-center justify-between border-t border-ink/10 pt-4 text-xs font-bold">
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
      </div>
    </AdminShell>
  )
}
