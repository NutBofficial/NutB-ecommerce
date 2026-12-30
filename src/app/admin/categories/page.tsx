'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { Image as ImageIcon, Plus, Trash2, Upload } from 'lucide-react'
import { AdminShell } from '@/components/admin/AdminShell'
import type { CategoryDTO } from '@/types/store'

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<CategoryDTO[]>([])
  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [description, setDescription] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [uploading, setUploading] = useState(false)

  async function load() {
    const res = await fetch('/api/admin/categories')
    const d = await res.json()
    setCategories(d.categories || [])
  }

  useEffect(() => {
    load()
  }, [])

  async function uploadImage(file: File | undefined) {
    if (!file) return
    setUploading(true)
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd })
      const d = await res.json()
      if (res.ok && d.url) setImageUrl(d.url)
    } finally {
      setUploading(false)
    }
  }

  async function add(e: FormEvent) {
    e.preventDefault()
    const res = await fetch('/api/admin/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, slug, description, image_url: imageUrl || null }),
    })
    if (res.ok) {
      setName('')
      setSlug('')
      setDescription('')
      setImageUrl('')
      await load()
    }
  }

  async function updateImage(c: CategoryDTO, file: File | undefined) {
    if (!file) return
    const fd = new FormData()
    fd.append('file', file)
    const up = await fetch('/api/admin/upload', { method: 'POST', body: fd })
    const d = await up.json()
    if (!up.ok || !d.url) return
    await fetch('/api/admin/categories', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: c.id,
        name: c.name,
        slug: c.slug,
        description: c.description,
        image_url: d.url,
        display_order: c.display_order,
        is_active: c.is_active,
      }),
    })
    await load()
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
              <div key={c.id} className="flex items-center justify-between gap-3 py-3">
                <div className="flex items-center gap-3">
                  {c.image_url ? (
                    <img
                      src={c.image_url}
                      alt={c.name}
                      className="size-12 rounded-xl border border-ink/10 object-cover"
                    />
                  ) : (
                    <div className="grid size-12 place-items-center rounded-xl border border-dashed border-ink/20 text-[#514d67]">
                      <ImageIcon size={18} />
                    </div>
                  )}
                  <div>
                    <p className="font-extrabold">{c.name}</p>
                    <p className="text-xs text-[#514d67]">/{c.slug}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <label className="cursor-pointer rounded-full border border-ink/20 px-3 py-1 text-xs font-bold hover:bg-cream">
                    Upload
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) => updateImage(c, e.target.files?.[0])}
                    />
                  </label>
                  <button type="button" onClick={() => remove(c.id)} className="text-red-600">
                    <Trash2 size={16} />
                  </button>
                </div>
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
          <div className="rounded-xl border border-ink/12 bg-cream/50 p-3">
            <p className="mb-2 text-xs font-extrabold uppercase text-[#514d67]">Category Image (Cloudinary)</p>
            <div className="flex items-center gap-3">
              {imageUrl ? (
                <img src={imageUrl} alt="Category preview" className="size-12 rounded-lg object-cover" />
              ) : (
                <div className="grid size-12 place-items-center rounded-lg border border-dashed border-ink/20 bg-white text-[#514d67]">
                  <ImageIcon size={16} />
                </div>
              )}
              <label className="inline-flex min-h-9 cursor-pointer items-center gap-1.5 rounded-full bg-white px-3 text-xs font-extrabold text-ink ring-1 ring-ink/15 hover:bg-honey">
                <Upload size={13} /> {uploading ? 'Uploading...' : 'Upload Image'}
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  className="hidden"
                  onChange={(e) => uploadImage(e.target.files?.[0])}
                />
              </label>
            </div>
          </div>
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
