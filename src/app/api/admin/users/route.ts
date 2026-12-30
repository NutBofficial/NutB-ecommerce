import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { hashPassword, requireAdminApi } from '@/lib/auth'
import {
  createAdminUser,
  listAdmins,
  listAuditLogs,
} from '@/lib/db/user-repo'

const createAdminSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
})

export async function GET(req: NextRequest) {
  try {
    const guard = await requireAdminApi('users.manage')
    if (guard.error) return guard.error

    const mode = new URL(req.url).searchParams.get('mode')
    if (mode === 'roles') {
      return NextResponse.json({
        roles: [
          { slug: 'admin', name: 'Admin' },
          { slug: 'customer', name: 'Customer' },
        ],
      })
    }
    if (mode === 'audit') {
      return NextResponse.json({ logs: await listAuditLogs() })
    }

    const admins = await listAdmins()
    return NextResponse.json({ admins })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const guard = await requireAdminApi('users.manage')
    if (guard.error) return guard.error

    const body = await req.json()
    const parsed = createAdminSchema.safeParse(body)
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || 'Name, email, and password are required' },
        { status: 400 }
      )
    }

    const passwordHash = await hashPassword(parsed.data.password)
    const id = await createAdminUser({
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash,
    })
    return NextResponse.json({ id, role: 'admin' }, { status: 201 })
  } catch {
    return NextResponse.json({ error: 'Server error' }, { status: 500 })
  }
}
