'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useState, type FormEvent } from 'react'
import { Plus, Trash2, Upload, Video, X } from 'lucide-react'
import { AdminShell } from '@/components/admin/AdminShell'
import type { ServingVideoDTO } from '@/lib/db/cms-repo'

function VideoStaticPreview({
  videoUrl,
  thumbnailUrl,
  title,
}: {
  videoUrl: string
  thumbnailUrl?: string | null
  title: string
}) {
  if (thumbnailUrl) {
    return (
      <img
        src={thumbnailUrl}
        alt={title}
        className="size-full object-cover"
      />
    )
  }
  if (videoUrl && !videoUrl.includes('youtube.com') && !videoUrl.includes('youtu.be')) {
    return (
      <video
        src={`${videoUrl}#t=0.1`}
        muted
        playsInline
        preload="metadata"
        className="pointer-events-none size-full object-cover"
      />
    )
  }
  return (
    <div className="grid size-full place-items-center bg-ink text-white/60">
      <Video size={28} />
    </div>
  )
}

export default function AdminVideosPage() {
  const [videos, setVideos] = useState<ServingVideoDTO[]>([])
  const [modalOpen, setModalOpen] = useState(false)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [title, setTitle] = useState('')
  const [videoUrl, setVideoUrl] = useState('')
  const [thumbnailUrl, setThumbnailUrl] = useState('')
  const [displayOrder, setDisplayOrder] = useState(1)
  const [isActive, setIsActive] = useState(true)
  const [uploading, setUploading] = useState(false)
  const [sectionText, setSectionText] = useState({
    serving_eyebrow: 'Serving ideas',
    serving_heading: 'Beyond the jar.',
    serving_subtitle: 'Watch how our community spoons, drizzles, and crunches NUTB every day.',
  })
  const [savedTextMsg, setSavedTextMsg] = useState('')

  async function load() {
    const [r, sRes] = await Promise.all([
      fetch('/api/admin/videos'),
      fetch('/api/admin/settings'),
    ])
    const d = await r.json()
    const sData = await sRes.json()
    setVideos(d.videos || [])
    const map: Record<string, string> = {}
    for (const s of (sData.settings || []) as Array<{ setting_key: string; setting_value: string | null }>) {
      if (s.setting_value != null) map[s.setting_key] = s.setting_value
    }
    setSectionText((prev) => ({
      serving_eyebrow: map.serving_eyebrow || prev.serving_eyebrow,
      serving_heading: map.serving_heading || prev.serving_heading,
      serving_subtitle: map.serving_subtitle || prev.serving_subtitle,
    }))
  }

  async function saveSectionText(e: FormEvent) {
    e.preventDefault()
    const res = await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        updates: Object.entries(sectionText).map(([key, value]) => ({
          key,
          value,
          group: 'serving',
        })),
      }),
    })
    if (res.ok) {
      setSavedTextMsg('Section heading & subtitle saved!')
      setTimeout(() => setSavedTextMsg(''), 2500)
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function uploadFile(file: File | undefined, target: 'video' | 'thumb') {
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      alert(target === 'video' ? 'Video must be 5 MB or smaller.' : 'Image must be 5 MB or smaller.')
      return
    }
    setUploading(true)
    try {
      if (target === 'video') {
        // Direct browser-to-Cloudinary upload so large videos bypass Vercel
        const sigRes = await fetch('/api/admin/upload?folder=nutb%2Fvideos')
        const sig = await sigRes.json().catch(() => ({}))
        if (!sigRes.ok || !sig.signature) {
          alert(sig.error || `Upload failed (HTTP ${sigRes.status})`)
          return
        }

        const fd = new FormData()
        fd.append('file', file)
        fd.append('api_key', sig.apiKey)
        fd.append('timestamp', String(sig.timestamp))
        fd.append('folder', sig.folder)
        fd.append('signature', sig.signature)

        const cloudRes = await fetch(
          `https://api.cloudinary.com/v1_1/${sig.cloudName}/video/upload`,
          { method: 'POST', body: fd }
        )
        const cloudData = await cloudRes.json().catch(() => ({}))
        if (cloudRes.ok && cloudData.secure_url) {
          setVideoUrl(cloudData.secure_url)
        } else {
          alert(cloudData.error?.message || `Cloudinary upload failed (HTTP ${cloudRes.status})`)
        }
        return
      }

      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd })
      const data = await res.json().catch(() => ({}))
      if (res.ok && data.url) {
        setThumbnailUrl(data.url)
      } else {
        alert(data.error || `Upload failed (HTTP ${res.status})`)
      }
    } finally {
      setUploading(false)
    }
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    const method = editingId ? 'PUT' : 'POST'
    const res = await fetch('/api/admin/videos', {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: editingId,
        title,
        video_url: videoUrl,
        thumbnail_url: thumbnailUrl || null,
        display_order: Number(displayOrder),
        is_active: isActive,
      }),
    })
    if (res.ok) {
      setModalOpen(false)
      setEditingId(null)
      setTitle('')
      setVideoUrl('')
      setThumbnailUrl('')
      await load()
    }
  }

  async function remove(id: number) {
    await fetch(`/api/admin/videos?id=${id}`, { method: 'DELETE' })
    await load()
  }

  return (
    <AdminShell title="Serving Videos">
      <form
        onSubmit={saveSectionText}
        className="mb-5 space-y-3 rounded-2xl border border-ink/10 bg-white p-4 sm:p-5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-extrabold">Section Heading & Subtitle</h2>
          {savedTextMsg && <span className="text-xs font-bold text-emerald-700">{savedTextMsg}</span>}
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="text-xs font-bold">
            Top Eyebrow
            <input
              value={sectionText.serving_eyebrow}
              onChange={(e) =>
                setSectionText({ ...sectionText, serving_eyebrow: e.target.value })
              }
              className="mt-1 block min-h-10 w-full rounded-lg border border-ink/25 px-3 text-sm"
            />
          </label>
          <label className="text-xs font-bold">
            Main Heading
            <input
              value={sectionText.serving_heading}
              onChange={(e) =>
                setSectionText({ ...sectionText, serving_heading: e.target.value })
              }
              className="mt-1 block min-h-10 w-full rounded-lg border border-ink/25 px-3 text-sm font-bold"
            />
          </label>
        </div>
        <label className="block text-xs font-bold">
          Subtitle / Small Text
          <input
            value={sectionText.serving_subtitle}
            onChange={(e) =>
              setSectionText({ ...sectionText, serving_subtitle: e.target.value })
            }
            className="mt-1 block min-h-10 w-full rounded-lg border border-ink/25 px-3 text-sm"
          />
        </label>
        <button
          type="submit"
          className="rounded-full bg-cobalt px-5 py-2 text-xs font-extrabold text-white"
        >
          Save Section Text
        </button>
      </form>

      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm font-bold text-[#514d67]">
          {videos.filter((v) => v.is_active).length} / 4 active 9:16 videos shown on Homepage
        </p>
        <button
          type="button"
          onClick={() => {
            setEditingId(null)
            setTitle('')
            setVideoUrl('')
            setThumbnailUrl('')
            setDisplayOrder(videos.length + 1)
            setIsActive(true)
            setModalOpen(true)
          }}
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-cobalt px-5 text-sm font-extrabold text-white transition hover:bg-ink"
        >
          <Plus size={17} /> Add Video
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {videos.map((v) => (
          <div key={v.id} className="overflow-hidden rounded-2xl border border-ink/10 bg-white">
            <div className="relative aspect-[9/16] w-full bg-ink">
              <VideoStaticPreview
                videoUrl={v.video_url}
                thumbnailUrl={v.thumbnail_url}
                title={v.title}
              />
              <span
                className={`absolute top-2.5 right-2.5 rounded-full px-2.5 py-0.5 text-[11px] font-bold shadow-sm ${
                  v.is_active ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-200 text-gray-700'
                }`}
              >
                {v.is_active ? 'Active' : 'Hidden'}
              </span>
              <span className="absolute top-2.5 left-2.5 rounded-full bg-ink/80 px-2.5 py-0.5 text-[11px] font-extrabold text-white">
                #{v.display_order}
              </span>
            </div>
            <div className="p-3.5">
              <p className="truncate text-sm font-extrabold">{v.title}</p>
              <div className="mt-3 flex justify-end gap-3 border-t border-ink/10 pt-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(v.id)
                    setTitle(v.title)
                    setVideoUrl(v.video_url)
                    setThumbnailUrl(v.thumbnail_url || '')
                    setDisplayOrder(v.display_order)
                    setIsActive(v.is_active)
                    setModalOpen(true)
                  }}
                  className="text-xs font-extrabold text-cobalt underline"
                >
                  Edit
                </button>
                <button type="button" onClick={() => remove(v.id)} className="text-red-600">
                  <Trash2 size={15} />
                </button>
              </div>
            </div>
          </div>
        ))}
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
              onSubmit={submit}
              className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-white p-6 shadow-2xl"
            >
              <div className="mb-4 flex items-center justify-between border-b border-ink/10 pb-3">
                <h2 className="text-lg font-extrabold">
                  {editingId ? 'Edit Serving Video' : 'Add Serving Video (9:16 Front View)'}
                </h2>
                <button type="button" onClick={() => setModalOpen(false)}>
                  <X size={20} />
                </button>
              </div>

              <div className="grid gap-5 sm:grid-cols-[200px_1fr] sm:items-start">
                {/* 9:16 Front View Preview */}
                <div>
                  <p className="mb-1.5 text-xs font-extrabold uppercase text-[#514d67]">
                    9:16 Front Preview
                  </p>
                  <div className="relative aspect-[9/16] w-full overflow-hidden rounded-2xl border border-ink/15 bg-ink">
                    <VideoStaticPreview
                      videoUrl={videoUrl}
                      thumbnailUrl={thumbnailUrl}
                      title={title || 'Video Preview'}
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="block text-xs font-bold">
                    Video Title *
                    <input
                      required
                      placeholder="e.g. Yogurt Bowl Crunch"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="mt-1 min-h-10 w-full rounded-lg border border-ink/25 px-3 text-sm"
                    />
                  </label>

                  <label className="block text-xs font-bold">
                    Video File (.mp4 / .webm, Max 5 MB) or URL *
                    <div className="mt-1 flex gap-2">
                      <input
                        required
                        placeholder="/uploads/... or YouTube URL"
                        value={videoUrl}
                        onChange={(e) => setVideoUrl(e.target.value)}
                        className="min-h-10 flex-1 rounded-lg border border-ink/25 px-3 text-sm"
                      />
                      <label className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-ink/25 bg-cream px-3 text-xs font-extrabold hover:bg-honey">
                        <Upload size={14} /> {uploading ? 'Uploading...' : 'Upload MP4'}
                        <input
                          type="file"
                          accept="video/mp4,video/webm"
                          className="hidden"
                          onChange={(e) => uploadFile(e.target.files?.[0], 'video')}
                        />
                      </label>
                    </div>
                  </label>

                  <label className="block text-xs font-bold">
                    Video Thumbnail Image (Optional)
                    <div className="mt-1 flex gap-2">
                      <input
                        placeholder="/uploads/... or image URL"
                        value={thumbnailUrl}
                        onChange={(e) => setThumbnailUrl(e.target.value)}
                        className="min-h-10 flex-1 rounded-lg border border-ink/25 px-3 text-sm"
                      />
                      <label className="inline-flex min-h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-ink/25 bg-cream px-3 text-xs font-extrabold hover:bg-honey">
                        <Upload size={14} /> Image
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          className="hidden"
                          onChange={(e) => uploadFile(e.target.files?.[0], 'thumb')}
                        />
                      </label>
                    </div>
                  </label>

                  <div className="flex items-center justify-between gap-4 pt-1">
                    <label className="text-xs font-bold">
                      Display Order
                      <input
                        type="number"
                        value={displayOrder}
                        onChange={(e) => setDisplayOrder(Number(e.target.value))}
                        className="ml-2 w-16 rounded-lg border border-ink/25 px-2 py-1"
                      />
                    </label>
                    <label className="flex items-center gap-1.5 text-xs font-bold">
                      <input
                        type="checkbox"
                        checked={isActive}
                        onChange={(e) => setIsActive(e.target.checked)}
                      />
                      Active on Storefront
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="mt-2 inline-flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-cobalt text-sm font-extrabold text-white"
                  >
                    <Plus size={17} /> {editingId ? 'Save Video' : 'Add Video'}
                  </button>
                </div>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>
    </AdminShell>
  )
}
