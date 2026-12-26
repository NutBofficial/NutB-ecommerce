import crypto from 'node:crypto'
import { cookies } from 'next/headers'
import { getAuthSecret } from '@/lib/env'
import type { SessionPayload } from '@/types'

export const CUSTOMER_COOKIE_NAME = 'nutb_customer_session'
export const ADMIN_COOKIE_NAME = 'nutb_admin_session'
const SESSION_TTL_SECONDS = 60 * 60 * 24 * 7 // 7 days

function signPayload(encodedPayload: string): string {
  const secret = getAuthSecret()
  return crypto.createHmac('sha256', secret).update(encodedPayload).digest('base64url')
}

export function createSessionToken(payload: Omit<SessionPayload, 'exp'>): string {
  const fullPayload: SessionPayload = {
    ...payload,
    exp: Math.floor(Date.now() / 1000) + SESSION_TTL_SECONDS,
  }
  const encoded = Buffer.from(JSON.stringify(fullPayload), 'utf8').toString('base64url')
  const signature = signPayload(encoded)
  return `${encoded}.${signature}`
}

export function verifySessionToken(token: string | undefined | null): SessionPayload | null {
  if (!token || !token.includes('.')) return null
  const [encoded, signature] = token.split('.')
  if (!encoded || !signature) return null

  const expected = signPayload(encoded)
  const sigBuf = Buffer.from(signature)
  const expBuf = Buffer.from(expected)
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload
    if (!parsed.exp || parsed.exp < Math.floor(Date.now() / 1000)) {
      return null
    }
    return parsed
  } catch {
    return null
  }
}

export async function setCustomerSessionCookie(payload: Omit<SessionPayload, 'exp' | 'type'>) {
  const token = createSessionToken({ ...payload, type: 'customer' })
  const cookieStore = await cookies()
  cookieStore.set(CUSTOMER_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  })
}

export async function clearCustomerSessionCookie() {
  const cookieStore = await cookies()
  cookieStore.delete(CUSTOMER_COOKIE_NAME)
}

export async function getCustomerSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get(CUSTOMER_COOKIE_NAME)?.value
  const payload = verifySessionToken(token)
  if (!payload || payload.type !== 'customer') return null
  return payload
}

export async function setAdminSessionCookie(payload: Omit<SessionPayload, 'exp' | 'type'>) {
  const token = createSessionToken({ ...payload, type: 'admin' })
  const cookieStore = await cookies()
  cookieStore.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: SESSION_TTL_SECONDS,
  })
}

export async function clearAdminSessionCookie() {
  const cookieStore = await cookies()
  cookieStore.delete(ADMIN_COOKIE_NAME)
}

export async function getAdminSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies()
  const token = cookieStore.get(ADMIN_COOKIE_NAME)?.value
  const payload = verifySessionToken(token)
  if (!payload || payload.type !== 'admin') return null
  return payload
}
