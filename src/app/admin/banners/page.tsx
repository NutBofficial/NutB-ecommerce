'use client'

import { useEffect, useState } from 'react'
import { Check, Image as ImageIcon, Upload } from 'lucide-react'
import { AdminShell } from '@/components/admin/AdminShell'

type SectionKey = 'hero' | 'showcase' | 'founder' | 'process' | 'gift' | 'faq' | 'mix'

const sectionTabs: Array<{ id: SectionKey; label: string; desc: string }> = [
  { id: 'hero', label: 'Hero Banner', desc: 'Top banner, Desktop & Mobile images, CTA' },
  { id: 'showcase', label: 'Why NUTB', desc: 'From Kerala, with honey (3-button blue section)' },
  { id: 'founder', label: 'Meet the Founder', desc: 'Founder photo & story (Our Story page)' },
  { id: 'process', label: 'Inside the Jar', desc: '3-step process heading & step images' },
  { id: 'gift', label: 'Mini Boost Gift Box', desc: 'Gift box section text & image' },
  { id: 'faq', label: 'The Sweet Details', desc: 'Homepage FAQ heading & eyebrow' },
  { id: 'mix', label: 'The Original NUTB Jar', desc: 'Story page bottom showcase' },
]

function ImageUploader({
  label,
  value,
  onChange,
}: {
  label: string
  value: string
  onChange: (url: string) => void
}) {
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')

  async function onFile(file: File | undefined) {
    if (!file) return
    setUploading(true)
    setUploadError('')
    try {
      const fd = new FormData()
      fd.append('file', file)
      const res = await fetch('/api/admin/upload', { method: 'POST', body: fd })
      const d = await res.json().catch(() => ({}))
      if (res.ok && d.url) {
        onChange(d.url)
      } else {
        setUploadError(d.error || `Upload failed (HTTP ${res.status})`)
      }
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="rounded-xl border border-ink/12 bg-cream/50 p-3">
      <p className="mb-2 text-xs font-extrabold uppercase text-[#514d67]">{label}</p>
      <div className="flex flex-wrap items-center gap-3">
        {value ? (
          <img
            src={value}
            alt={label}
            className="size-16 rounded-lg border border-ink/15 bg-white object-cover"
          />
        ) : (
          <div className="grid size-16 place-items-center rounded-lg border border-dashed border-ink/25 bg-white text-[#514d67]">
            <ImageIcon size={20} />
          </div>
        )}
        <div className="min-w-0 flex-1 space-y-2">
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="/images/... or /uploads/..."
            className="min-h-9 w-full rounded-lg border border-ink/20 bg-white px-3 text-xs"
          />
          <div className="flex items-center gap-2">
            <label className="inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full bg-white px-3 text-xs font-extrabold text-ink shadow-2xs ring-1 ring-ink/15 hover:bg-honey">
              <Upload size={13} /> {uploading ? 'Uploading...' : 'Upload Image'}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="hidden"
                onChange={(e) => onFile(e.target.files?.[0])}
              />
            </label>
            {value && (
              <button
                type="button"
                onClick={() => onChange('')}
                className="text-xs font-bold text-red-600 hover:underline"
              >
                Clear
              </button>
            )}
          </div>
          {uploadError && (
            <p className="text-xs font-bold text-red-600">{uploadError}</p>
          )}
        </div>
      </div>
    </div>
  )
}

export default function AdminSiteSectionsPage() {
  const [activeTab, setActiveTab] = useState<SectionKey>('hero')
  const [values, setValues] = useState<Record<string, string>>({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [savedMsg, setSavedMsg] = useState('')

  useEffect(() => {
    fetch('/api/admin/settings')
      .then((r) => r.json())
      .then((d) => {
        const map: Record<string, string> = {}
        for (const s of (d.settings || []) as Array<{ setting_key: string; setting_value: string | null }>) {
          map[s.setting_key] = s.setting_value ?? ''
        }
        setValues(map)
      })
      .finally(() => setLoading(false))
  }, [])

  function setField(key: string, val: string) {
    setValues((prev) => ({ ...prev, [key]: val }))
  }

  async function saveKeys(keys: string[], group: string) {
    setSaving(true)
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          updates: keys.map((key) => ({ key, value: values[key] ?? '', group })),
        }),
      })
      if (res.ok) {
        setSavedMsg('Section saved & live cache updated!')
        setTimeout(() => setSavedMsg(''), 3000)
      }
    } finally {
      setSaving(false)
    }
  }

  return (
    <AdminShell title="Site Sections">
      {loading ? (
        <p className="text-sm font-bold text-[#514d67]">Loading sections from TiDB...</p>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[240px_1fr] lg:items-start">
          {/* Left side: Sticky section selector */}
          <div className="space-y-1 rounded-2xl border border-ink/10 bg-white p-2.5 lg:sticky lg:top-20">
            {sectionTabs.map((tab) => {
              const active = activeTab === tab.id
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id)
                    window.scrollTo({ top: 0, behavior: 'smooth' })
                  }}
                  className={`w-full rounded-xl px-3 py-2 text-left transition ${
                    active ? 'bg-cobalt text-white' : 'hover:bg-cream'
                  }`}
                >
                  <p className="text-sm font-extrabold">{tab.label}</p>
                  <p className={`text-[11px] ${active ? 'text-white/80' : 'text-[#514d67]'}`}>
                    {tab.desc}
                  </p>
                </button>
              )
            })}
          </div>

          {/* Right side: Visual editor */}
          <div className="rounded-2xl border border-ink/10 bg-white p-4 sm:p-5">
            {savedMsg && (
              <div className="mb-4 flex items-center gap-2 rounded-xl bg-emerald-50 p-3 text-sm font-bold text-emerald-900">
                <Check size={16} /> {savedMsg}
              </div>
            )}

            {activeTab === 'hero' && (
              <div className="space-y-4">
                <h2 className="text-lg font-extrabold">Hero Banner (First Section)</h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="text-xs font-bold">
                    Heading Line 1
                    <input
                      value={values.hero_heading_1 || ''}
                      onChange={(e) => setField('hero_heading_1', e.target.value)}
                      className="mt-1 block min-h-10 w-full rounded-lg border border-ink/25 px-3 text-sm"
                    />
                  </label>
                  <label className="text-xs font-bold">
                    Heading Line 2 (Golden Italic)
                    <input
                      value={values.hero_heading_2 || ''}
                      onChange={(e) => setField('hero_heading_2', e.target.value)}
                      className="mt-1 block min-h-10 w-full rounded-lg border border-ink/25 px-3 text-sm"
                    />
                  </label>
                </div>
                <label className="block text-xs font-bold">
                  Hero Description
                  <textarea
                    rows={3}
                    value={values.hero_description || ''}
                    onChange={(e) => setField('hero_description', e.target.value)}
                    className="mt-1 block w-full rounded-lg border border-ink/25 p-3 text-sm"
                  />
                </label>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="text-xs font-bold">
                    Button Text
                    <input
                      value={values.hero_cta_label || ''}
                      onChange={(e) => setField('hero_cta_label', e.target.value)}
                      className="mt-1 block min-h-10 w-full rounded-lg border border-ink/25 px-3 text-sm"
                    />
                  </label>
                  <label className="text-xs font-bold">
                    Button Link
                    <input
                      value={values.hero_cta_url || ''}
                      onChange={(e) => setField('hero_cta_url', e.target.value)}
                      className="mt-1 block min-h-10 w-full rounded-lg border border-ink/25 px-3 text-sm"
                    />
                  </label>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <ImageUploader
                    label="Hero Product Image (Desktop)"
                    value={values.hero_image_desktop || ''}
                    onChange={(u) => setField('hero_image_desktop', u)}
                  />
                  <ImageUploader
                    label="Hero Product Image (Mobile)"
                    value={values.hero_image_mobile || ''}
                    onChange={(u) => setField('hero_image_mobile', u)}
                  />
                </div>
                <ImageUploader
                  label="Hero Background Image (Optional over #0824a2)"
                  value={values.hero_bg_image_url || ''}
                  onChange={(u) => setField('hero_bg_image_url', u)}
                />
                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    saveKeys(
                      [
                        'hero_heading_1',
                        'hero_heading_2',
                        'hero_description',
                        'hero_cta_label',
                        'hero_cta_url',
                        'hero_image_desktop',
                        'hero_image_mobile',
                        'hero_bg_image_url',
                      ],
                      'hero'
                    )
                  }
                  className="rounded-full bg-cobalt px-6 py-2.5 text-sm font-extrabold text-white"
                >
                  {saving ? 'Saving...' : 'Save Hero Banner'}
                </button>
              </div>
            )}

            {activeTab === 'founder' && (
              <div className="space-y-4">
                <h2 className="text-lg font-extrabold">Meet the Founder</h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="text-xs font-bold">
                    Eyebrow Label
                    <input
                      value={values.founder_eyebrow || ''}
                      onChange={(e) => setField('founder_eyebrow', e.target.value)}
                      className="mt-1 block min-h-10 w-full rounded-lg border border-ink/25 px-3 text-sm"
                    />
                  </label>
                  <label className="text-xs font-bold">
                    Founder Name
                    <input
                      value={values.founder_name || ''}
                      onChange={(e) => setField('founder_name', e.target.value)}
                      className="mt-1 block min-h-10 w-full rounded-lg border border-ink/25 px-3 text-sm"
                    />
                  </label>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="text-xs font-bold">
                    Heading
                    <input
                      value={values.founder_heading || ''}
                      onChange={(e) => setField('founder_heading', e.target.value)}
                      className="mt-1 block min-h-10 w-full rounded-lg border border-ink/25 px-3 text-sm"
                    />
                  </label>
                  <label className="text-xs font-bold">
                    Role / Badge
                    <input
                      value={values.founder_role || ''}
                      onChange={(e) => setField('founder_role', e.target.value)}
                      className="mt-1 block min-h-10 w-full rounded-lg border border-ink/25 px-3 text-sm"
                    />
                  </label>
                </div>
                <label className="block text-xs font-bold">
                  Founder Story / Bio (English)
                  <textarea
                    rows={3}
                    value={values.founder_bio || ''}
                    onChange={(e) => setField('founder_bio', e.target.value)}
                    className="mt-1 block w-full rounded-lg border border-ink/25 p-3 text-sm"
                  />
                </label>
                <label className="block text-xs font-bold">
                  Founder Story / Bio (Malayalam — മലയാളം)
                  <textarea
                    rows={3}
                    value={values.founder_bio_ml || ''}
                    onChange={(e) => setField('founder_bio_ml', e.target.value)}
                    placeholder="Optional Malayalam translation for the Read More & language toggle..."
                    className="mt-1 block w-full rounded-lg border border-ink/25 p-3 text-sm"
                  />
                </label>
                <ImageUploader
                  label="Founder Photo"
                  value={values.founder_image_url || ''}
                  onChange={(u) => setField('founder_image_url', u)}
                />
                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    saveKeys(
                      [
                        'founder_eyebrow',
                        'founder_heading',
                        'founder_name',
                        'founder_role',
                        'founder_bio',
                        'founder_bio_ml',
                        'founder_image_url',
                      ],
                      'founder'
                    )
                  }
                  className="rounded-full bg-cobalt px-6 py-2.5 text-sm font-extrabold text-white"
                >
                  {saving ? 'Saving...' : 'Save Founder Section'}
                </button>
              </div>
            )}

            {activeTab === 'process' && (
              <div className="space-y-4">
                <h2 className="text-lg font-extrabold">Inside the Jar (How it’s made)</h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="text-xs font-bold">
                    Eyebrow
                    <input
                      value={values.process_eyebrow || ''}
                      onChange={(e) => setField('process_eyebrow', e.target.value)}
                      className="mt-1 block min-h-10 w-full rounded-lg border border-ink/25 px-3 text-sm"
                    />
                  </label>
                  <label className="text-xs font-bold">
                    Heading
                    <input
                      value={values.process_heading || ''}
                      onChange={(e) => setField('process_heading', e.target.value)}
                      className="mt-1 block min-h-10 w-full rounded-lg border border-ink/25 px-3 text-sm"
                    />
                  </label>
                </div>
                <label className="block text-xs font-bold">
                  Subtitle
                  <input
                    value={values.process_subtitle || ''}
                    onChange={(e) => setField('process_subtitle', e.target.value)}
                    className="mt-1 block min-h-10 w-full rounded-lg border border-ink/25 px-3 text-sm"
                  />
                </label>
                {[1, 2, 3].map((step) => (
                  <div key={step} className="space-y-2 rounded-xl border border-ink/12 p-4">
                    <p className="text-xs font-extrabold uppercase text-cobalt">Step 0{step}</p>
                    <input
                      placeholder="Step title"
                      value={values[`process_step_${step}_title`] || ''}
                      onChange={(e) => setField(`process_step_${step}_title`, e.target.value)}
                      className="min-h-10 w-full rounded-lg border border-ink/25 px-3 text-sm font-bold"
                    />
                    <textarea
                      rows={2}
                      placeholder="Step description"
                      value={values[`process_step_${step}_desc`] || ''}
                      onChange={(e) => setField(`process_step_${step}_desc`, e.target.value)}
                      className="w-full rounded-lg border border-ink/25 p-2.5 text-sm"
                    />
                    <ImageUploader
                      label={`Step 0${step} Image`}
                      value={values[`process_step_${step}_image`] || ''}
                      onChange={(u) => setField(`process_step_${step}_image`, u)}
                    />
                  </div>
                ))}
                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    saveKeys(
                      [
                        'process_eyebrow',
                        'process_heading',
                        'process_subtitle',
                        'process_step_1_title',
                        'process_step_1_desc',
                        'process_step_1_image',
                        'process_step_2_title',
                        'process_step_2_desc',
                        'process_step_2_image',
                        'process_step_3_title',
                        'process_step_3_desc',
                        'process_step_3_image',
                      ],
                      'process'
                    )
                  }
                  className="rounded-full bg-cobalt px-6 py-2.5 text-sm font-extrabold text-white"
                >
                  {saving ? 'Saving...' : 'Save Inside the Jar'}
                </button>
              </div>
            )}

            {activeTab === 'gift' && (
              <div className="space-y-4">
                <h2 className="text-lg font-extrabold">The Mini Boost Gift Box</h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="text-xs font-bold">
                    Eyebrow
                    <input
                      value={values.gift_eyebrow || ''}
                      onChange={(e) => setField('gift_eyebrow', e.target.value)}
                      className="mt-1 block min-h-10 w-full rounded-lg border border-ink/25 px-3 text-sm"
                    />
                  </label>
                  <label className="text-xs font-bold">
                    Heading
                    <input
                      value={values.gift_heading || ''}
                      onChange={(e) => setField('gift_heading', e.target.value)}
                      className="mt-1 block min-h-10 w-full rounded-lg border border-ink/25 px-3 text-sm"
                    />
                  </label>
                </div>
                <label className="block text-xs font-bold">
                  Description
                  <textarea
                    rows={3}
                    value={values.gift_description || ''}
                    onChange={(e) => setField('gift_description', e.target.value)}
                    className="mt-1 block w-full rounded-lg border border-ink/25 p-3 text-sm"
                  />
                </label>
                <ImageUploader
                  label="Gift Box Image"
                  value={values.gift_image_url || ''}
                  onChange={(u) => setField('gift_image_url', u)}
                />
                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    saveKeys(
                      ['gift_eyebrow', 'gift_heading', 'gift_description', 'gift_image_url'],
                      'gift'
                    )
                  }
                  className="rounded-full bg-cobalt px-6 py-2.5 text-sm font-extrabold text-white"
                >
                  {saving ? 'Saving...' : 'Save Gift Box Section'}
                </button>
              </div>
            )}

            {activeTab === 'faq' && (
              <div className="space-y-4">
                <h2 className="text-lg font-extrabold">The Sweet Details (FAQ Section)</h2>
                <label className="block text-xs font-bold">
                  Eyebrow
                  <input
                    value={values.faq_eyebrow || ''}
                    onChange={(e) => setField('faq_eyebrow', e.target.value)}
                    className="mt-1 block min-h-10 w-full rounded-lg border border-ink/25 px-3 text-sm"
                  />
                </label>
                <label className="block text-xs font-bold">
                  Heading
                  <input
                    value={values.faq_heading || ''}
                    onChange={(e) => setField('faq_heading', e.target.value)}
                    className="mt-1 block min-h-10 w-full rounded-lg border border-ink/25 px-3 text-sm"
                  />
                </label>
                <ImageUploader
                  label="FAQ Section Image"
                  value={values.faq_image_url || ''}
                  onChange={(u) => setField('faq_image_url', u)}
                />
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => saveKeys(['faq_eyebrow', 'faq_heading', 'faq_image_url'], 'faq')}
                  className="rounded-full bg-cobalt px-6 py-2.5 text-sm font-extrabold text-white"
                >
                  {saving ? 'Saving...' : 'Save FAQ Section'}
                </button>
              </div>
            )}

            {activeTab === 'showcase' && (
              <div className="space-y-5">
                <h2 className="text-lg font-extrabold">Why NUTB — From Kerala, with honey</h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="text-xs font-bold">
                    Eyebrow
                    <input
                      value={values.home_showcase_eyebrow || ''}
                      onChange={(e) => setField('home_showcase_eyebrow', e.target.value)}
                      className="mt-1 block min-h-10 w-full rounded-lg border border-ink/25 px-3 text-sm"
                    />
                  </label>
                  <label className="text-xs font-bold">
                    Heading
                    <input
                      value={values.home_showcase_heading || ''}
                      onChange={(e) => setField('home_showcase_heading', e.target.value)}
                      className="mt-1 block min-h-10 w-full rounded-lg border border-ink/25 px-3 text-sm"
                    />
                  </label>
                </div>

                {([1, 2, 3] as const).map((n) => (
                  <div key={n} className="space-y-3 rounded-xl border border-ink/12 p-4">
                    <p className="text-xs font-extrabold uppercase text-cobalt">Card 0{n}</p>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <label className="text-xs font-bold">
                        Button Label
                        <input
                          value={values[`home_showcase_${n}_tab`] || ''}
                          onChange={(e) => setField(`home_showcase_${n}_tab`, e.target.value)}
                          className="mt-1 block min-h-10 w-full rounded-lg border border-ink/25 px-3 text-sm"
                        />
                      </label>
                      <label className="text-xs font-bold">
                        Title
                        <input
                          value={values[`home_showcase_${n}_title`] || ''}
                          onChange={(e) => setField(`home_showcase_${n}_title`, e.target.value)}
                          className="mt-1 block min-h-10 w-full rounded-lg border border-ink/25 px-3 text-sm"
                        />
                      </label>
                    </div>
                    <textarea
                      rows={2}
                      value={values[`home_showcase_${n}_desc`] || ''}
                      onChange={(e) => setField(`home_showcase_${n}_desc`, e.target.value)}
                      placeholder="Card description"
                      className="block w-full rounded-lg border border-ink/25 p-2.5 text-sm"
                    />
                    <ImageUploader
                      label={`Card 0${n} Image`}
                      value={values[`home_showcase_${n}_image`] || ''}
                      onChange={(u) => setField(`home_showcase_${n}_image`, u)}
                    />
                  </div>
                ))}

                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    saveKeys(
                      [
                        'home_showcase_eyebrow',
                        'home_showcase_heading',
                        'home_showcase_1_tab',
                        'home_showcase_1_title',
                        'home_showcase_1_desc',
                        'home_showcase_1_image',
                        'home_showcase_2_tab',
                        'home_showcase_2_title',
                        'home_showcase_2_desc',
                        'home_showcase_2_image',
                        'home_showcase_3_tab',
                        'home_showcase_3_title',
                        'home_showcase_3_desc',
                        'home_showcase_3_image',
                      ],
                      'showcase'
                    )
                  }
                  className="rounded-full bg-cobalt px-6 py-2.5 text-sm font-extrabold text-white"
                >
                  {saving ? 'Saving...' : 'Save Why NUTB Section'}
                </button>
              </div>
            )}

            {activeTab === 'mix' && (
              <div className="space-y-4">
                <h2 className="text-lg font-extrabold">The Original NUTB Jar (Story Page)</h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="text-xs font-bold">
                    Eyebrow
                    <input
                      value={values.mix_eyebrow || ''}
                      onChange={(e) => setField('mix_eyebrow', e.target.value)}
                      className="mt-1 block min-h-10 w-full rounded-lg border border-ink/25 px-3 text-sm"
                    />
                  </label>
                  <label className="text-xs font-bold">
                    Heading
                    <input
                      value={values.mix_heading || ''}
                      onChange={(e) => setField('mix_heading', e.target.value)}
                      className="mt-1 block min-h-10 w-full rounded-lg border border-ink/25 px-3 text-sm"
                    />
                  </label>
                </div>
                <label className="block text-xs font-bold">
                  Button Label
                  <input
                    value={values.mix_cta_label || ''}
                    onChange={(e) => setField('mix_cta_label', e.target.value)}
                    className="mt-1 block min-h-10 w-full rounded-lg border border-ink/25 px-3 text-sm"
                  />
                </label>
                <ImageUploader
                  label="Original NUTB Jar Campaign Image"
                  value={values.mix_image_url || ''}
                  onChange={(u) => setField('mix_image_url', u)}
                />
                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    saveKeys(['mix_eyebrow', 'mix_heading', 'mix_cta_label', 'mix_image_url'], 'mix')
                  }
                  className="rounded-full bg-cobalt px-6 py-2.5 text-sm font-extrabold text-white"
                >
                  {saving ? 'Saving...' : 'Save Original Jar Section'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </AdminShell>
  )
}
