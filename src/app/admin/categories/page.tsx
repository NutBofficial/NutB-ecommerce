'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { AdminShell } from '@/components/admin/AdminShell'
import type { CategoryDTO } from '@/types/store'

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<CategoryDTO[]>([])
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [description, setDescription] = useState('')

  async function load() {
    const res = await fetch('/api/admin/categories')
    const d = await res.json()
    setCategories(d.categories || [])
  }

  useEffect(() => {
    load()
  }, [])

  async function add(e: FormEvent) {
    e.preventDefault()
    const res = await fetch('/api/admin/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, slug, description }),
    })
    if (res.ok) {
      setName('')
      setSlug('')
      setDescription('')
      await load()
    }
  }

  async function remove(id: number) {
    await fetch(`/api/admin/categories?id=${id}`, { method: 'DELETE' })
    await load()
  }

  return (
    <AdminShell title="Categories">
      <div className="grid gap-6 lg:grid-cols-[1.2fr_.8fr]">
        <div className="rounded-2xl border border-ink/10 bg-white p-5">
          <h2 className="mb-4 text-base font-extrabold">Categories ({categories.length})</h2>
          <div className="divide-y divide-ink/10 text-sm">
            {categories.map((c) => (
              <div key={c.id} className="flex items-center justify-between py-3">
                <div>
                  <p className="font-extrabold">{c.name}</p>
                  <p className="text-xs text-[#514d67]">/{c.slug}</p>
                </div>
                <button type="button" onClick={() => remove(c.id)} className="text-red-600">
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={add} className="space-y-3 rounded-2xl border border-ink/10 bg-white p-5">
          <h2 className="text-base font-extrabold">Add Category</h2>
          <input
            required
            placeholder="Category Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="min-h-10 w-full rounded-lg border border-ink/25 px-3 text-sm"
          />
          <input
            required
            placeholder="Slug (e.g. gift-boxes)"
            value={slug}
            onChange={(e) => setSlug(e.target.value)}
            className="min-h-10 w-full rounded-lg border border-ink/25 px-3 text-sm"
          />
          <textarea
            rows={3}
            placeholder="Description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full rounded-lg border border-ink/25 p-3 text-sm"
          />
          <button
            type="submit"
            className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-cobalt text-sm font-extrabold text-white"
          >
            <Plus size={17} /> Create Category
          </button>
        </form>
      </div>
    </AdminShell>
  )
}
