'use client'

import { useEffect, useState } from 'react'
import { AdminShell } from '@/components/admin/AdminShell'

export default function AdminReviewsPage() {
  const [reviews, setReviews] = useState<Array<{ id: number; product_name: string; author_name: string; rating: number; comment: string; is_approved: number }>>([])

  async function load() {
    const r = await fetch('/api/admin/cms?section=reviews')
    const d = await r.json()
    setReviews(d.reviews || [])
  }
  useEffect(() => { load() }, [])

  async function toggle(id: number, approved: boolean) {
    await fetch('/api/admin/cms', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ section: 'reviews', id, is_approved: approved }),
    })
    await load()
  }

  return (
    <AdminShell title="Reviews">
      <div className="rounded-2xl border border-ink/10 bg-white p-5">
        {reviews.length === 0 ? (
          <p className="text-sm text-[#514d67]">No customer reviews submitted yet.</p>
        ) : (
          <div className="divide-y divide-ink/10 text-sm">
            {reviews.map((r) => (
              <div key={r.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-extrabold">{r.product_name} · {r.rating}★ by {r.author_name}</p>
                  <p className="text-xs text-[#514d67]">{r.comment}</p>
                </div>
                <button type="button" onClick={() => toggle(r.id, !r.is_approved)} className="rounded-full border border-ink/25 px-3 py-1 text-xs font-bold">
                  {r.is_approved ? 'Approved' : 'Hidden'}
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </AdminShell>
  )
}
