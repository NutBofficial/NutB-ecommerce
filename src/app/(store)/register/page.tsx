'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState, type FormEvent } from 'react'
import { ArrowRight } from 'lucide-react'
import {
  blueButton,
  display,
  eyebrow,
  SparkSvg,
  wrap,
} from '@/components/common/FigmaArtwork'
import { useStore } from '@/components/common/StoreProvider'

export default function RegisterPage() {
  const router = useRouter()
  const { refreshUser } = useStore()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, phone, password, confirmPassword }),
      })
      const data = await res.json()
      if (!res.ok) {
        setError(data.error || 'Registration failed')
        setLoading(false)
        return
      }
      await refreshUser()
      router.push('/my-account')
    } catch {
      setError('Unable to create account right now')
      setLoading(false)
    }
  }

  return (
    <section className={`${wrap} flex min-h-[75vh] flex-col items-center justify-center pt-20 pb-20`}>
      <div className="w-full max-w-md">
        <div className="mb-7 text-center">
          <p className={`${eyebrow} justify-center text-honey`}>
             Join NUTB
          </p>
          <h1 className={`${display} mt-2 text-6xl sm:text-7xl`}>Register.</h1>
        </div>

        <form
          onSubmit={onSubmit}
          className="space-y-4 rounded-2xl bg-white p-6 text-ink shadow-xl sm:p-8"
        >
        {error && (
          <div className="rounded-lg bg-red-50 p-3 text-sm font-bold text-red-700">{error}</div>
        )}
        <label className="block text-sm font-bold">
          Full name
          <input
            required
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="mt-1 block min-h-12 w-full rounded-lg border border-ink/30 px-3 font-normal"
          />
        </label>
        <label className="block text-sm font-bold">
          Email
          <input
            required
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="mt-1 block min-h-12 w-full rounded-lg border border-ink/30 px-3 font-normal"
          />
        </label>
        <label className="block text-sm font-bold">
          Phone number
          <input
            required
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="mt-1 block min-h-12 w-full rounded-lg border border-ink/30 px-3 font-normal"
          />
        </label>
        <label className="block text-sm font-bold">
          Password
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
          Confirm password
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
          {loading ? 'Creating account...' : 'Create account'} <ArrowRight size={18} />
        </button>

        <p className="pt-2 text-center text-sm text-[#514d67]">
          Already have an account?{' '}
          <Link href="/login" className="font-extrabold text-cobalt underline">
            Sign in
          </Link>
        </p>
      </form>
      </div>
    </section>
  )
}
