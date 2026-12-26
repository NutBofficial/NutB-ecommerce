import crypto from 'node:crypto'
import fs from 'node:fs'
import path from 'node:path'
import { closePool, getPool } from '../../src/lib/db/connection'
import { loadDatabaseEnv, splitSqlStatements } from './env-loader'

async function runMigrations() {
  loadDatabaseEnv()
  const pool = getPool()
  const conn = await pool.getConnection()

  try {
    await conn.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
        filename VARCHAR(255) NOT NULL,
        checksum CHAR(64) NOT NULL,
        executed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        UNIQUE KEY uq_schema_migrations_filename (filename)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
    `)

    const [rows] = await conn.query('SELECT filename, checksum FROM schema_migrations')
    const applied = new Map<string, string>()
    for (const row of rows as Array<{ filename: string; checksum: string }>) {
      applied.set(row.filename, row.checksum)
    }

    const migrationsDir = path.join(process.cwd(), 'database', 'migrations')
    const files = fs
      .readdirSync(migrationsDir)
      .filter((f) => f.endsWith('.sql'))
      .sort()

    let ranCount = 0

    for (const file of files) {
      const fullPath = path.join(migrationsDir, file)
      const content = fs.readFileSync(fullPath, 'utf8')
      const checksum = crypto.createHash('sha256').update(content).digest('hex')

      if (applied.has(file)) {
        if (applied.get(file) !== checksum) {
          console.warn(`[WARN] Migration ${file} checksum differs from recorded checksum.`)
        }
        continue
      }

      console.log(`Applying migration: ${file}...`)
      const statements = splitSqlStatements(content)

      for (const stmt of statements) {
        await conn.query(stmt)
      }

      await conn.execute('INSERT INTO schema_migrations (filename, checksum) VALUES (?, ?)', [
        file,
        checksum,
      ])
      ranCount++
      console.log(`Applied: ${file}`)
    }

    if (ranCount === 0) {
      console.log('All migrations are already up to date.')
    } else {
      console.log(`Successfully applied ${ranCount} migration(s).`)
    }
  } finally {
    conn.release()
    await closePool()
  }
}

runMigrations().catch((err) => {
  console.error('Migration failed:', err)
  process.exit(1)
})
