import crypto from 'node:crypto'
import type { RowDataPacket } from 'mysql2/promise'
import { executeSql, queryOne, queryRows } from '@/lib/db/query'

export interface AdminRow extends RowDataPacket {
  id: number
  uuid: string
  role_id: number
  role_name: string
  role_slug: string
  name: string
  email: string
  password_hash: string
  is_active: number
  last_login_at: string | null
  created_at: string
}

export async function findAdminByEmail(email: string): Promise<AdminRow | null> {
  return queryOne<AdminRow>(
    `SELECT a.*, r.name AS role_name, r.slug AS role_slug
     FROM admins a
     JOIN admin_roles r ON r.id = a.role_id
     WHERE a.email = ?
     LIMIT 1`,
    [email.toLowerCase()]
  )
}

const adminPermCache = new Map<
  number,
  { data: (AdminRow & { permissions: string[] }) | null; expiresAt: number }
>()

export function invalidateAdminCache(adminId?: number) {
  if (typeof adminId === 'number') {
    adminPermCache.delete(adminId)
  } else {
    adminPermCache.clear()
  }
}

export async function findAdminWithPermissions(adminId: number) {
  const cached = adminPermCache.get(adminId)
  if (cached && cached.expiresAt > Date.now()) {
    return cached.data
  }

  const admin = await queryOne<AdminRow>(
    `SELECT a.*, r.name AS role_name, r.slug AS role_slug
     FROM admins a
     JOIN admin_roles r ON r.id = a.role_id
     WHERE a.id = ?
     LIMIT 1`,
    [adminId]
  )
  if (!admin) {
    adminPermCache.set(adminId, { data: null, expiresAt: Date.now() + 15_000 })
    return null
  }

  const perms = await queryRows<Array<RowDataPacket & { code: string }>>(
    `SELECT p.code
     FROM permissions p
     JOIN role_permissions rp ON rp.permission_id = p.id
     WHERE rp.role_id = ?`,
    [admin.role_id]
  )

  const result = {
    ...admin,
    permissions: perms.map((p) => p.code),
  }
  adminPermCache.set(adminId, { data: result, expiresAt: Date.now() + 60_000 })
  return result
}

export async function touchAdminLastLogin(adminId: number) {
  await executeSql('UPDATE admins SET last_login_at = NOW() WHERE id = ?', [adminId])
}

export async function listAdmins() {
  return queryRows<AdminRow[]>(
    `SELECT a.id, a.uuid, a.role_id, a.name, a.email, a.is_active, a.last_login_at, a.created_at,
            r.name AS role_name, r.slug AS role_slug
     FROM admins a
     JOIN admin_roles r ON r.id = a.role_id
     ORDER BY a.id ASC`
  )
}

export async function createAdminUser(input: {
  roleId: number
  name: string
  email: string
  passwordHash: string
}) {
  const res = await executeSql(
    'INSERT INTO admins (uuid, role_id, name, email, password_hash, is_active) VALUES (?, ?, ?, ?, ?, 1)',
    [crypto.randomUUID(), input.roleId, input.name, input.email.toLowerCase(), input.passwordHash]
  )
  return res.insertId
}

export async function listRolesWithPermissions() {
  const roles = await queryRows<RowDataPacket[]>('SELECT * FROM admin_roles ORDER BY id ASC')
  const permissions = await queryRows<RowDataPacket[]>('SELECT * FROM permissions ORDER BY module, id')
  const mappings = await queryRows<RowDataPacket[]>('SELECT role_id, permission_id FROM role_permissions')
  return { roles, permissions, mappings }
}

export async function writeAuditLog(input: {
  actorType: 'admin' | 'user' | 'system' | 'webhook'
  actorId?: number | null
  action: string
  entityType: string
  entityId?: string | number | null
  details?: Record<string, unknown> | null
  ipAddress?: string | null
}) {
  await executeSql(
    `INSERT INTO audit_logs (actor_type, actor_id, action, entity_type, entity_id, details, ip_address)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      input.actorType,
      input.actorId ?? null,
      input.action,
      input.entityType,
      input.entityId != null ? String(input.entityId) : null,
      input.details ? JSON.stringify(input.details) : null,
      input.ipAddress ?? null,
    ]
  )
}

export async function listAuditLogs(limit = 100) {
  return queryRows<RowDataPacket[]>(
    `SELECT l.*, a.name AS admin_name, a.email AS admin_email
     FROM audit_logs l
     LEFT JOIN admins a ON l.actor_type = 'admin' AND a.id = l.actor_id
     ORDER BY l.created_at DESC
     LIMIT ?`,
    [limit]
  )
}
