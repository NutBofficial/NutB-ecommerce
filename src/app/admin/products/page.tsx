'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState, type FormEvent } from 'react'
import { Plus, Trash2, Upload, X } from 'lucide-react'
import { AdminShell } from '@/components/admin/AdminShell'
import { rupees } from '@/components/common/FigmaArtwork'
import { getAdminCache, setAdminCache } from '@/lib/admin/client-cache'
import type { CategoryDTO, ProductDTO } from '@/types/store'

const emptyForm = {
  category_id: 1,
  name: '',
  slug: '',
  sku: '',
  badge_tag: '',
  card_bg_color: '#ffe8a6',
  short_size_label: '290 g · 1 jar',
  short_description: '',
  description: '',
  price: 299,
  compare_at_price: 349,
  is_featured: true,
  is_published: true,
  seo_title: '',
  seo_description: '',
  stock_quantity: 50,
  low_stock_threshold: 10,
  image_url: '/images/jar.webp',
}

export default function AdminProductsPage() {
  const cached = getAdminCache<{ products: ProductDTO[]; categories: CategoryDTO[] }>('admin:products')
  const [products, setProducts] = useState<ProductDTO[]>(cached?.products ?? [])
  const [categories, setCategories] = useState<CategoryDTO[]>(cached?.categories ?? [])
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [form, setForm] = useState(emptyForm)

  async function loadAll() {
    const [pRes, cRes] = await Promise.all([
      fetch('/api/admin/products'),
      fetch('/api/admin/categories'),
    ])
    const pData = await pRes.json()
    const cData = await cRes.json()
    const nextProducts = pData.products || []
    const nextCategories = cData.categories || []
    setProducts(nextProducts)
    setCategories(nextCategories)
    setAdminCache('admin:products', { products: nextProducts, categories: nextCategories })
  }

  useEffect(() => {
    loadAll()
  }, [])

  async function uploadImage(file: File | undefined) {
    if (!file) return
    setUploading(true)
    setUploadError('')
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd })
      const d = await res.json().catch(() => ({}))
      if (res.ok && d.url) {
        setForm((prev) => ({ ...prev, image_url: d.url }))
      } else {
        setUploadError(d.error || `Upload failed (HTTP ${res.status})`)
      }
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    const url = editingId ? `/api/admin/products/${editingId}` : '/api/admin/products'
    const method = editingId ? 'PUT' : 'POST'
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        category_id: Number(form.category_id),
        price: Number(form.price),
        compare_at_price: form.compare_at_price ? Number(form.compare_at_price) : null,
        stock_quantity: Number(form.stock_quantity),
        low_stock_threshold: Number(form.low_stock_threshold),
      }),
    })
    if (res.ok) {
      setModalOpen(false)
      setEditingId(null)
      setForm(emptyForm)
      await loadAll()
    }
  }

  async function remove(id: number) {
    if (!confirm('Delete this product permanently?')) return
    await fetch(`/api/admin/products/${id}`, { method: 'DELETE' })
    await loadAll()
  }

  return (
    <AdminShell title="Products">
      <div className="mb-5 flex items-center justify-between">
        <p className="text-sm font-bold text-[#514d67]">{products.length} product(s) in TiDB</p>
        <button
          type="button"
          onClick={() => {
            setEditingId(null)
            setForm(emptyForm)
            setModalOpen(true)
          }}
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-cobalt px-5 text-sm font-extrabold text-white transition hover:bg-ink"
        >
          <Plus size={17} /> Add Product
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-ink/10 bg-white p-5">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-ink/15 text-xs uppercase text-[#514d67]">
              <th className="py-2">Product</th>
              <th className="py-2">SKU</th>
              <th className="py-2">Price</th>
              <th className="py-2">Stock</th>
              <th className="py-2">Status</th>
              <th className="py-2 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-ink/10">
            {products.map((p) => (
              <tr key={p.id}>
                <td className="py-3">
                  <div className="flex items-center gap-3">
                    <img
                      src={p.images[0]?.image_url || '/images/jar.webp'}
                      alt={p.name}
                      className="size-11 rounded-lg bg-cream object-contain p-1"
                    />
                    <div>
                      <p className="font-bold">{p.name}</p>
                      <p className="text-xs text-[#514d67]">/{p.slug}</p>
                    </div>
                  </div>
                </td>
                <td className="py-3 text-xs">{p.sku}</td>
                <td className="py-3 font-bold">{rupees(p.price)}</td>
                <td className="py-3">{p.stock_quantity}</td>
                <td className="py-3">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      p.is_published ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-700'
                    }`}
                  >
                    {p.is_published ? 'Published' : 'Draft'}
                  </span>
                </td>
                <td className="py-3 text-right">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(p.id)
                      setForm({
                        category_id: p.category_id,
                        name: p.name,
                        slug: p.slug,
                        sku: p.sku,
                        badge_tag: p.badge_tag || '',
                        card_bg_color: p.card_bg_color,
                        short_size_label: p.short_size_label || '',
                        short_description: p.short_description || '',
                        description: p.description || '',
                        price: p.price,
                        compare_at_price: p.compare_at_price ?? 0,
                        is_featured: p.is_featured,
                        is_published: p.is_published,
                        seo_title: p.seo_title || '',
                        seo_description: p.seo_description || '',
                        stock_quantity: p.stock_quantity,
                        low_stock_threshold: p.low_stock_threshold,
                        image_url: p.images[0]?.image_url || '/images/jar.webp',
                      })
                      setModalOpen(true)
                    }}
                    className="mr-3 text-xs font-extrabold text-cobalt underline"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(p.id)}
                    className="text-red-600"
                    aria-label="Delete product"
                  >
                    <Trash2 size={15} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AnimatePresence>
        {modalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setModalOpen(false)}
            className="fixed inset-0 z-50 grid place-items-center bg-ink/55 p-4"
          >
            <motion.form
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              onSubmit={handleSubmit}
              className="max-h-[90vh] w-full max-w-xl space-y-3 overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between border-b border-ink/10 pb-3">
                <h2 className="text-lg font-extrabold">
                  {editingId ? 'Edit Product' : 'Add New Product'}
                </h2>
                <button type="button" onClick={() => setModalOpen(false)}>
                  <X size={20} />
                </button>
              </div>

              <input
                required
                placeholder="Product Name"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="min-h-10 w-full rounded-lg border border-ink/25 px-3 text-sm"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  required
                  placeholder="URL Slug (e.g. golden-jar)"
                  value={form.slug}
                  onChange={(e) => setForm({ ...form, slug: e.target.value })}
                  className="min-h-10 rounded-lg border border-ink/25 px-3 text-sm"
                />
                <input
                  required
                  placeholder="SKU"
                  value={form.sku}
                  onChange={(e) => setForm({ ...form, sku: e.target.value })}
                  className="min-h-10 rounded-lg border border-ink/25 px-3 text-sm"
                />
              </div>
              <select
                value={form.category_id}
                onChange={(e) => setForm({ ...form, category_id: Number(e.target.value) })}
                className="min-h-10 w-full rounded-lg border border-ink/25 px-3 text-sm"
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              <div className="grid grid-cols-3 gap-2">
                <input
                  required
                  type="number"
                  placeholder="Price ₹"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                  className="min-h-10 rounded-lg border border-ink/25 px-3 text-sm"
                />
                <input
                  type="number"
                  placeholder="Compare ₹"
                  value={form.compare_at_price}
                  onChange={(e) => setForm({ ...form, compare_at_price: Number(e.target.value) })}
                  className="min-h-10 rounded-lg border border-ink/25 px-3 text-sm"
                />
                <input
                  required
                  type="number"
                  placeholder="Stock"
                  value={form.stock_quantity}
                  onChange={(e) => setForm({ ...form, stock_quantity: Number(e.target.value) })}
                  className="min-h-10 rounded-lg border border-ink/25 px-3 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <input
                  placeholder="Badge Tag (e.g. THE ORIGINAL)"
                  value={form.badge_tag}
                  onChange={(e) => setForm({ ...form, badge_tag: e.target.value })}
                  className="min-h-10 rounded-lg border border-ink/25 px-3 text-sm"
                />
                <input
                  placeholder="Size Label (e.g. 290 g · 1 jar)"
                  value={form.short_size_label}
                  onChange={(e) => setForm({ ...form, short_size_label: e.target.value })}
                  className="min-h-10 rounded-lg border border-ink/25 px-3 text-sm"
                />
              </div>

              <div className="flex items-center gap-3 rounded-xl bg-cream p-3">
                <img
                  src={form.image_url || '/images/jar.webp'}
                  alt="Preview"
                  className="size-14 rounded-lg bg-white object-contain p-1"
                />
                <div className="flex-1 space-y-1.5">
                  <input
                    placeholder="Product Image URL"
                    value={form.image_url}
                    onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                    className="min-h-9 w-full rounded-lg border border-ink/25 bg-white px-3 text-xs"
                  />
                  <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-full bg-white px-3 py-1 text-xs font-extrabold shadow-2xs ring-1 ring-ink/15 hover:bg-honey">
                    <Upload size={13} /> {uploading ? 'Uploading...' : 'Upload Product Photo'}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="hidden"
                      onChange={(e) => uploadImage(e.target.files?.[0])}
                    />
                  </label>
                  {uploadError && (
                    <p className="text-xs font-bold text-red-600">{uploadError}</p>
                  )}
                </div>
              </div>

              <textarea
                rows={3}
                placeholder="Description"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full rounded-lg border border-ink/25 p-3 text-sm"
              />
              <div className="flex items-center gap-4 text-xs font-bold">
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={form.is_published}
                    onChange={(e) => setForm({ ...form, is_published: e.target.checked })}
                  />
                  Published
                </label>
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={form.is_featured}
                    onChange={(e) => setForm({ ...form, is_featured: e.target.checked })}
                  />
                  Featured
                </label>
              </div>
              <button
                type="submit"
                className="inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-cobalt text-sm font-extrabold text-white"
              >
                <Plus size={17} /> {editingId ? 'Save Changes' : 'Create Product'}
              </button>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </AdminShell>
  )
}
