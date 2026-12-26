import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import bcrypt from 'bcryptjs'
import { closePool, getPool } from '../../src/lib/db/connection'
import { loadDatabaseEnv, splitSqlStatements } from './env-loader'

async function bootstrapAdmin() {
  const pool = getPool()
  const email = process.env.ADMIN_BOOTSTRAP_EMAIL?.trim() || 'admin@nutb.in'
  const password = process.env.ADMIN_BOOTSTRAP_PASSWORD?.trim() || 'ChangeMe@12345'

  const [existing] = await pool.execute('SELECT id FROM admins WHERE email = ?', [email])
  if ((existing as Array<{ id: number }>).length > 0) {
    console.log(`Admin user ${email} already exists.`)
    return
  }

  const [roles] = await pool.execute("SELECT id FROM admin_roles WHERE slug = 'super-admin' LIMIT 1")
  const roleId = (roles as Array<{ id: number }>)[0]?.id
  if (!roleId) {
    console.warn('Super-admin role not found; skipping admin bootstrap.')
    return
  }

  const passwordHash = await bcrypt.hash(password, 12)
  await pool.execute(
    'INSERT INTO admins (uuid, role_id, name, email, password_hash, is_active) VALUES (?, ?, ?, ?, ?, 1)',
    [crypto.randomUUID(), roleId, 'NUTB Super Admin', email, passwordHash]
  )
  console.log(`Bootstrapped initial Super Admin: ${email}`)
}

async function runSeeds() {
  loadDatabaseEnv()
  const pool = getPool()
  const conn = await pool.getConnection()

  try {
    const seedsDir = path.join(process.cwd(), 'database', 'seeds')
    const files = fs
      .readdirSync(seedsDir)
      .filter((f) => f.endsWith('.sql'))
      .sort()

    for (const file of files) {
      console.log(`Running seed: ${file}...`)
      const content = fs.readFileSync(path.join(seedsDir, file), 'utf8')
      const statements = splitSqlStatements(content)
      for (const stmt of statements) {
        await conn.query(stmt)
      }
      console.log(`Completed seed: ${file}`)
    }
  } finally {
    conn.release()
  }

  await bootstrapAdmin()
  await closePool()
  console.log('Database seeding finished.')
}

runSeeds().catch((err) => {
  console.error('Seeding failed:', err)
  process.exit(1)
})
