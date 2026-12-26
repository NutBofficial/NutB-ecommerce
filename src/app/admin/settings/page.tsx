'use client'

import { useEffect, useState, type FormEvent } from 'react'
import { AdminShell } from '@/components/admin/AdminShell'

interface SettingField {
  key: string
  label: string
  group: string
  hint?: string
}

const CORE_SETTINGS: SettingField[] = [
  { key: 'site_name', label: 'Website Name', group: 'general' },
  { key: 'site_tagline', label: 'Tagline', group: 'general' },
  { key: 'announcement_text', label: 'Top Announcement Bar Text', group: 'general' },
  {
    key: 'whatsapp_business_number',
    label: 'Primary WhatsApp Order Number (with country code, e.g. 919000000000)',
    group: 'whatsapp',
    hint: 'All customer WhatsApp orders and support links route to this number.',
  },
  {
    key: 'contact_phone',
    label: 'Contact Phone Number (Customer Support)',
    group: 'contact',
  },
  { key: 'contact_email', label: 'Contact Email', group: 'contact' },
  { key: 'business_address', label: 'Business Address', group: 'contact' },
  {
    key: 'location_map_url',
    label: 'Google Maps / Location Link',
    group: 'contact',
    hint: 'Paste your Google Maps share URL to make the Location card clickable on Contact Us.',
  },
  { key: 'currency_code', label: 'Currency Code', group: 'commerce' },
  { key: 'currency_symbol', label: 'Currency Symbol', group: 'commerce' },
  { key: 'tax_rate_percent', label: 'Tax Rate (%)', group: 'tax' },
  { key: 'default_seo_title', label: 'Default SEO Title', group: 'seo' },
  { key: 'default_seo_description', label: 'Default SEO Description', group: 'seo' },
]

export default function AdminSettingsPage() {
  const [values, setValues] = useState<Record<string, string>>({})
  const [saved, setSaved] = useState(false)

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
  }, [])

  async function save(e: FormEvent) {
    e.preventDefault()
    await fetch('/api/admin/settings', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        updates: CORE_SETTINGS.map((f) => ({
          key: f.key,
          value: values[f.key] ?? '',
          group: f.group,
        })),
      }),
    })
    setSaved(true)
    setTimeout(() => setSaved(false), 2500)
  }

  return (
    <AdminShell title="Store Settings">
      <form onSubmit={save} className="space-y-4 rounded-2xl border border-ink/10 bg-white p-5 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          {CORE_SETTINGS.map((field) => (
            <label key={field.key} className="block text-xs font-extrabold uppercase text-[#514d67]">
              {field.label}
              <input
                type="text"
                value={values[field.key] ?? ''}
                onChange={(e) => setValues((prev) => ({ ...prev, [field.key]: e.target.value }))}
                className="mt-1 block min-h-10 w-full rounded-lg border border-ink/25 px-3 text-sm font-normal text-ink"
              />
              {field.hint && (
                <span className="mt-1 block text-[11px] font-normal normal-case text-[#514d67]">
                  {field.hint}
                </span>
              )}
            </label>
          ))}
        </div>
        <button
          type="submit"
          className="rounded-full bg-cobalt px-6 py-2.5 text-sm font-extrabold text-white"
        >
          {saved ? 'Saved!' : 'Save Store Settings'}
        </button>
      </form>
    </AdminShell>
  )
}
