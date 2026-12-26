'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { Plus, Star, Trash2 } from 'lucide-react'
import { AdminShell } from '@/components/admin/AdminShell'
import type { TestimonialDTO } from '@/repositories/cms.repository'

export default function AdminTestimonialsPage() {
  const [items, setItems] = useState<TestimonialDTO[]>([])
  const [editingId, setEditingId] = useState<number | null>(null)
  const [authorName, setAuthorName] = useState('')
  const [authorLocation, setAuthorLocation] = useState('')
  const [rating, setRating] = useState(5)
  const [quote, setQuote] = useState('')
  const [isFeaturedHome, setIsFeaturedHome] = useState(false)
  const [isActive, setIsActive] = useState(true)

  async function load() {
    const r = await fetch('/api/admin/testimonials')
    const d = await r.json()
    setItems(d.testimonials || [])
  }

  useEffect(() => {
    load()
  }, [])

  async function submit(e: FormEvent) {
    e.preventDefault()
    const method = editingId ? 'PUT' : 'POST'
    const res = await fetch('/api/admin/testimonials', {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: editingId,
        author_name: authorName,
        author_location: authorLocation || null,
        rating: Number(rating),
        quote,
        is_featured_home: isFeaturedHome,
        is_active: isActive,
      }),
    })
    if (res.ok) {
      setEditingId(null)
      setAuthorName('')
      setAuthorLocation('')
      setRating(5)
      setQuote('')
      setIsFeaturedHome(false)
      await load()
    }
  }

  async function toggleHomeTick(item: TestimonialDTO) {
    await fetch('/api/admin/testimonials', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...item,
        is_featured_home: !item.is_featured_home,
      }),
    })
    await load()
  }

  async function remove(id: number) {
    await fetch(`/api/admin/testimonials?id=${id}`, { method: 'DELETE' })
    await load()
  }

  return (
    <AdminShell title="Testimonials">
      <div className="grid gap-6 lg:grid-cols-[1.2fr_.8fr]">
        <div className="rounded-2xl border border-ink/10 bg-white p-5">
          <h2 className="mb-1 text-base font-extrabold">Customer Testimonials ({items.length})</h2>
          <p className="mb-4 text-xs text-[#514d67]">
            Tick <strong>Show on Home</strong> on up to 3 testimonials to feature them on the Homepage. All active testimonials appear on the Our Story page.
          </p>
          <div className="divide-y divide-ink/10 text-sm">
            {items.map((t) => (
              <div key={t.id} className="flex items-start justify-between gap-3 py-3">
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <strong className="truncate">{t.author_name}</strong>
                    {t.author_location && (
                      <span className="text-xs text-[#514d67]">· {t.author_location}</span>
                    )}
                    <span className="inline-flex items-center gap-0.5 text-xs font-bold text-amber-600">
                      <Star size={12} className="fill-amber-500" /> {t.rating}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-[#514d67]">“{t.quote}”</p>
                </div>

                <div className="flex shrink-0 items-center gap-3">
                  <label className="flex cursor-pointer items-center gap-1.5 rounded-full bg-cream px-2.5 py-1 text-xs font-extrabold">
                    <input
                      type="checkbox"
                      checked={t.is_featured_home}
                      onChange={() => toggleHomeTick(t)}
                    />
                    Show on Home
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(t.id)
                      setAuthorName(t.author_name)
                      setAuthorLocation(t.author_location || '')
                      setRating(t.rating)
                      setQuote(t.quote)
                      setIsFeaturedHome(t.is_featured_home)
                      setIsActive(t.is_active)
                    }}
                    className="text-xs font-extrabold text-cobalt underline"
                  >
                    Edit
                  </button>
                  <button type="button" onClick={() => remove(t.id)} className="text-red-600">
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={submit} className="space-y-3 rounded-2xl border border-ink/10 bg-white p-5">
          <h2 className="text-base font-extrabold">
            {editingId ? 'Edit Testimonial' : 'Add Testimonial'}
          </h2>
          <input
            required
            placeholder="Customer Name"
            value={authorName}
            onChange={(e) => setAuthorName(e.target.value)}
            className="min-h-10 w-full rounded-lg border border-ink/25 px-3 text-sm"
          />
          <div className="grid grid-cols-2 gap-2">
            <input
              placeholder="City / Location"
              value={authorLocation}
              onChange={(e) => setAuthorLocation(e.target.value)}
              className="min-h-10 w-full rounded-lg border border-ink/25 px-3 text-sm"
            />
            <select
              value={rating}
              onChange={(e) => setRating(Number(e.target.value))}
              className="min-h-10 w-full rounded-lg border border-ink/25 px-3 text-sm"
            >
              {[5, 4, 3, 2, 1].map((r) => (
                <option key={r} value={r}>
                  {r} Stars
                </option>
              ))}
            </select>
          </div>
          <textarea
            required
            rows={4}
            placeholder="Customer review quote..."
            value={quote}
            onChange={(e) => setQuote(e.target.value)}
            className="w-full rounded-lg border border-ink/25 p-3 text-sm"
          />
          <div className="flex items-center gap-4 text-xs font-bold">
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={isFeaturedHome}
                onChange={(e) => setIsFeaturedHome(e.target.checked)}
              />
              Show on Homepage
            </label>
            <label className="flex items-center gap-1.5">
              <input
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
              />
              Active
            </label>
          </div>
          <button
            type="submit"
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-cobalt text-sm font-extrabold text-white"
          >
            <Plus size={17} /> {editingId ? 'Save Testimonial' : 'Add Testimonial'}
          </button>
        </form>
      </div>
    </AdminShell>
  )
}
