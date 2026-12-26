'use client'

import { useEffect, useState } from 'react'
import { Check } from 'lucide-react'
import { AdminShell } from '@/components/admin/AdminShell'

interface PageRow {
  id: number
  title: string
  slug: string
  content: string
  seo_title: string | null
  seo_description: string | null
  is_published: number
}

export default function AdminPagesPage() {
  const [pages, setPages] = useState<PageRow[]>([])
  const [savedSlug, setSavedSlug] = useState('')

  async function load() {
    const r = await fetch('/api/admin/cms?section=pages')
    const d = await r.json()
    const filtered = ((d.pages || []) as PageRow[]).filter((p) => p.slug !== 'about')
    setPages(filtered)
  }

  useEffect(() => {
    load()
  }, [])

  async function save(p: PageRow) {
    const res = await fetch('/api/admin/cms', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ section: 'pages', ...p, is_published: Boolean(p.is_published) }),
    })
    if (res.ok) {
      setSavedSlug(p.slug)
      setTimeout(() => setSavedSlug(''), 2500)
    }
    await load()
  }

  return (
    <AdminShell title="Policy & Contact Pages">
      <div className="space-y-4">
        {pages.map((p) => (
          <div key={p.id} className="space-y-3 rounded-2xl border border-ink/10 bg-white p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <strong className="text-base">{p.title}</strong>
                <span className="ml-2 text-xs font-bold text-cobalt">/{p.slug}</span>
              </div>
              {savedSlug === p.slug && (
                <span className="inline-flex items-center gap-1 text-xs font-extrabold text-emerald-700">
                  <Check size={14} /> Saved!
                </span>
              )}
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="text-xs font-bold">
                Page Title
                <input
                  value={p.title}
                  onChange={(e) =>
                    setPages((prev) =>
                      prev.map((x) => (x.id === p.id ? { ...x, title: e.target.value } : x))
                    )
                  }
                  className="mt-1 block min-h-9 w-full rounded-lg border border-ink/25 px-3 text-sm"
                />
              </label>
              <label className="text-xs font-bold">
                SEO Title
                <input
                  value={p.seo_title || ''}
                  onChange={(e) =>
                    setPages((prev) =>
                      prev.map((x) => (x.id === p.id ? { ...x, seo_title: e.target.value } : x))
                    )
                  }
                  className="mt-1 block min-h-9 w-full rounded-lg border border-ink/25 px-3 text-sm"
                />
              </label>
            </div>

            <label className="block text-xs font-bold">
              Page Content
              <textarea
                rows={4}
                value={p.content || ''}
                onChange={(e) =>
                  setPages((prev) =>
                    prev.map((x) => (x.id === p.id ? { ...x, content: e.target.value } : x))
                  )
                }
                className="mt-1 w-full rounded-lg border border-ink/25 p-3 text-sm font-normal"
              />
            </label>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 text-xs font-bold">
                <input
                  type="checkbox"
                  checked={Boolean(p.is_published)}
                  onChange={(e) =>
                    setPages((prev) =>
                      prev.map((x) =>
                        x.id === p.id ? { ...x, is_published: e.target.checked ? 1 : 0 } : x
                      )
                    )
                  }
                />
                Published
              </label>
              <button
                type="button"
                onClick={() => save(p)}
                className="rounded-full bg-cobalt px-5 py-2 text-xs font-extrabold text-white"
              >
                Save Page
              </button>
            </div>
          </div>
        ))}
      </div>
    </AdminShell>
  )
}
