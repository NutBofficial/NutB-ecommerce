import { closePool, getPool } from '../../src/lib/db/connection'
import { loadDatabaseEnv } from './env-loader'

async function resetDatabase() {
  loadDatabaseEnv()

  if (process.env.NODE_ENV === 'production') {
    console.error('REFUSING TO RESET: NODE_ENV is production.')
    process.exit(1)
  }

  if (process.env.ALLOW_DB_RESET !== 'true') {
    console.error('REFUSING TO RESET: Set ALLOW_DB_RESET=true in .env.local to allow development database reset.')
    process.exit(1)
  }

  const pool = getPool()
  const conn = await pool.getConnection()

  try {
    console.log('Disabling foreign key checks and dropping all tables...')
    await conn.query('SET FOREIGN_KEY_CHECKS = 0')
    const [rows] = await conn.query('SHOW TABLES')
    for (const row of rows as Array<Record<string, string>>) {
      const tableName = Object.values(row)[0]
      if (tableName) {
        await conn.query(`DROP TABLE IF EXISTS \`${tableName}\``)
        console.log(`Dropped table: ${tableName}`)
      }
    }
    await conn.query('SET FOREIGN_KEY_CHECKS = 1')
    console.log('All tables dropped. Run `npm run db:migrate && npm run db:seed` to rebuild.')
  } finally {
    conn.release()
    await closePool()
  }
}

resetDatabase().catch((err) => {
  console.error('Database reset failed:', err)
  process.exit(1)
})
