'use client'

import Link from 'next/link'
import { Suspense, useState, type FormEvent } from 'react'
import { useSearchParams } from 'next/navigation'
import { ArrowRight } from 'lucide-react'
import { blueButton, display, eyebrow, SparkSvg, wrap } from '@/components/common/FigmaArtwork'

function ResetPasswordInner() {
  const params = useSearchParams()
  const token = params.get('token') || ''
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [status, setStatus] = useState<{ ok: boolean; msg: string } | null>(null)
  const [loading, setLoading] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setLoading(true)
    const res = await fetch('/api/auth/reset-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, password, confirmPassword }),
    })
    const data = await res.json()
    setStatus({ ok: res.ok, msg: data.message || data.error || 'Done' })
    setLoading(false)
  }

  return (
    <section className={`${wrap} min-h-[65vh] pt-23 pb-20`}>
      <p className={`${eyebrow} text-honey`}>
       Password recovery
      </p>
      <h1 className={`${display} mt-2 mb-7 text-6xl sm:text-8xl`}>Reset password.</h1>

      <form
        onSubmit={onSubmit}
        className="max-w-md space-y-4 rounded-2xl bg-white p-6 text-ink sm:p-8"
      >
        {status && (
          <div
            className={`rounded-lg p-3 text-sm font-bold ${
              status.ok ? 'bg-emerald-50 text-emerald-900' : 'bg-red-50 text-red-700'
            }`}
          >
            {status.msg}
          </div>
        )}
        <label className="block text-sm font-bold">
          New password
          <input
            required
            minLength={8}
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 block min-h-12 w-full rounded-lg border border-ink/30 px-3 font-normal"
          />
        </label>
        <label className="block text-sm font-bold">
          Confirm new password
          <input
            required
            minLength={8}
            type="password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="mt-1 block min-h-12 w-full rounded-lg border border-ink/30 px-3 font-normal"
          />
        </label>
        <button disabled={loading} className={`${blueButton} w-full`} type="submit">
          {loading ? 'Updating...' : 'Update password'} <ArrowRight size={18} />
        </button>
        {status?.ok && (
          <Link href="/login" className="block text-center text-sm font-extrabold text-cobalt underline">
            Proceed to Sign in
          </Link>
        )}
      </form>
    </section>
  )
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="p-12 text-center">Loading...</div>}>
      <ResetPasswordInner />
    </Suspense>
  )
}
