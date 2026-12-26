import fs from 'node:fs'
import path from 'node:path'
import { closePool, getPool, testDatabaseConnection } from '../../src/lib/db/connection'
import { loadDatabaseEnv } from './env-loader'

async function checkStatus() {
  loadDatabaseEnv()
  const connCheck = await testDatabaseConnection()
  if (!connCheck.ok) {
    console.error('Database connection FAILED:', connCheck.error)
    process.exit(1)
  }

  console.log(`Database connected (${connCheck.latencyMs}ms).`)
  const pool = getPool()

  try {
    const [tables] = await pool.query("SHOW TABLES LIKE 'schema_migrations'")
    const hasMigrationsTable = (tables as unknown[]).length > 0

    const migrationsDir = path.join(process.cwd(), 'database', 'migrations')
    const allFiles = fs
      .readdirSync(migrationsDir)
      .filter((f) => f.endsWith('.sql'))
      .sort()

    if (!hasMigrationsTable) {
      console.log(`Pending migrations (${allFiles.length}):`, allFiles.join(', '))
      return
    }

    const [appliedRows] = await pool.query('SELECT filename, executed_at FROM schema_migrations ORDER BY filename')
    const appliedSet = new Set((appliedRows as Array<{ filename: string }>).map((r) => r.filename))
    const pending = allFiles.filter((f) => !appliedSet.has(f))

    console.log(`Applied migrations: ${appliedSet.size}`)
    console.log(`Pending migrations: ${pending.length}`, pending.length ? pending : '')

    const [productCount] = await pool.query('SELECT COUNT(*) AS cnt FROM products').catch(() => [[{ cnt: 'N/A' }]])
    const [orderCount] = await pool.query('SELECT COUNT(*) AS cnt FROM orders').catch(() => [[{ cnt: 'N/A' }]])
    const [userCount] = await pool.query('SELECT COUNT(*) AS cnt FROM users').catch(() => [[{ cnt: 'N/A' }]])

    console.log('Summary counts:', {
      products: (productCount as Array<{ cnt: number | string }>)[0]?.cnt,
      orders: (orderCount as Array<{ cnt: number | string }>)[0]?.cnt,
      users: (userCount as Array<{ cnt: number | string }>)[0]?.cnt,
    })
  } finally {
    await closePool()
  }
}

checkStatus().catch((err) => {
  console.error('Status check failed:', err)
  process.exit(1)
})
