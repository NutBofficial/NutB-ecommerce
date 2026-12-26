'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { ArrowRight, ShieldCheck } from 'lucide-react'
import { blueButton, display, Photo } from '@/components/common/FigmaArtwork'

export default function AdminLoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch('/api/admin/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Invalid admin credentials')
        setLoading(false)
        return
      }
      router.push('/admin/dashboard')
    } catch {
      setError('Unable to reach authentication service')
      setLoading(false)
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-ink p-5 text-ink">
      <div className="w-full max-w-md rounded-2xl bg-white p-7 shadow-2xl sm:p-9">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <Photo src="/images/logo/NUTB-logo.png" alt="NUTB" className="w-30 object-contain" />
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-cream px-3 py-1 text-xs font-extrabold uppercase text-cobalt">
            <ShieldCheck size={14} /> Admin Portal
          </span>
        </div>

        <h1 className={`${display} text-4xl text-ink`}>Admin sign in.</h1>
        <p className="mt-1 text-sm text-[#514d67]">
          Separate staff authentication for NUTB store management.
        </p>

        <form onSubmit={onSubmit} className="mt-6 space-y-4">
          {error && (
            <div className="rounded-lg bg-red-50 p-3 text-sm font-bold text-red-700">{error}</div>
          )}
          <label className="block text-sm font-bold">
            Admin Email
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@nutb.in"
              className="mt-1 block min-h-12 w-full rounded-lg border border-ink/30 px-3 font-normal"
            />
          </label>
          <label className="block text-sm font-bold">
            Password
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 block min-h-12 w-full rounded-lg border border-ink/30 px-3 font-normal"
            />
          </label>

          <button disabled={loading} type="submit" className={`${blueButton} w-full`}>
            {loading ? 'Signing in...' : 'Sign in to Dashboard'} <ArrowRight size={18} />
          </button>
        </form>

        <div className="mt-5 text-center">
          <Link href="/" className="text-xs font-bold text-[#514d67] hover:underline">
            ← Return to NUTB Storefront
          </Link>
        </div>
      </div>
    </div>
  )
}
