import fs from 'node:fs'
import mysql, { type Pool, type PoolOptions } from 'mysql2/promise'

export class DatabaseConfigurationError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'DatabaseConfigurationError'
  }
}

export class DatabaseConnectionError extends Error {
  constructor(message: string, public readonly causeError?: unknown) {
    super(message)
    this.name = 'DatabaseConnectionError'
  }
}

const globalForDb = globalThis as unknown as {
  __nutbMysqlPool?: Pool
}

function buildPoolConfig(): PoolOptions {
  const databaseUrl = process.env.DATABASE_URL?.trim()
  const sslCaPath = process.env.TIDB_SSL_CA?.trim()
  const sslEnabled = process.env.TIDB_SSL !== 'false'

  const sslConfig = sslEnabled
    ? {
        minVersion: 'TLSv1.2' as const,
        rejectUnauthorized: true,
        ...(sslCaPath && fs.existsSync(sslCaPath) ? { ca: fs.readFileSync(sslCaPath, 'utf8') } : {}),
      }
    : undefined

  if (databaseUrl) {
    const parsed = new URL(databaseUrl)
    const sslParam = parsed.searchParams.get('ssl')
    const needsSsl =
      sslParam !== 'false' &&
      (Boolean(sslParam) || parsed.hostname.includes('tidbcloud.com') || process.env.TIDB_SSL === 'true')

    return {
      host: parsed.hostname,
      port: parsed.port ? Number(parsed.port) : 4000,
      user: decodeURIComponent(parsed.username),
      password: decodeURIComponent(parsed.password),
      database: parsed.pathname.replace(/^\//, '') || 'nutb_store',
      waitForConnections: true,
      connectionLimit: 10,
      maxIdle: 10,
      idleTimeout: 60000,
      queueLimit: 0,
      enableKeepAlive: true,
      keepAliveInitialDelay: 0,
      decimalNumbers: true,
      timezone: 'Z',
      ...(needsSsl ? { ssl: sslConfig } : {}),
    }
  }

  const host = process.env.TIDB_HOST?.trim()
  const user = process.env.TIDB_USER?.trim()
  const database = process.env.TIDB_DATABASE?.trim() || 'nutb_store'

  if (!host || !user) {
    throw new DatabaseConfigurationError(
      'TiDB database is not configured. Please set DATABASE_URL or TIDB_HOST and TIDB_USER in .env.local.'
    )
  }

  return {
    host,
    port: Number(process.env.TIDB_PORT || 4000),
    user,
    password: process.env.TIDB_PASSWORD || '',
    database,
    waitForConnections: true,
    connectionLimit: 10,
    maxIdle: 10,
    idleTimeout: 60000,
    queueLimit: 0,
    enableKeepAlive: true,
    keepAliveInitialDelay: 0,
    decimalNumbers: true,
    timezone: 'Z',
    ...(sslEnabled ? { ssl: sslConfig } : {}),
  }
}

export function getPool(): Pool {
  if (!globalForDb.__nutbMysqlPool) {
    const config = buildPoolConfig()
    globalForDb.__nutbMysqlPool = mysql.createPool(config)
  }
  return globalForDb.__nutbMysqlPool
}

export async function testDatabaseConnection(): Promise<{ ok: boolean; latencyMs?: number; error?: string }> {
  const start = Date.now()
  try {
    const pool = getPool()
    await pool.query('SELECT 1 AS ping')
    return { ok: true, latencyMs: Date.now() - start }
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Unknown database connection error'
    return { ok: false, error: message }
  }
}

export async function closePool(): Promise<void> {
  if (globalForDb.__nutbMysqlPool) {
    await globalForDb.__nutbMysqlPool.end()
    globalForDb.__nutbMysqlPool = undefined
  }
}
