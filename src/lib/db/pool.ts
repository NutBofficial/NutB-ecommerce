import fs from 'node:fs'
import mysql, {
  type Pool,
  type PoolConnection,
  type PoolOptions,
  type ResultSetHeader,
  type RowDataPacket,
} from 'mysql2/promise'

export type SqlParam = string | number | boolean | Date | Buffer | null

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

export function isMySqlConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL?.trim() || process.env.TIDB_HOST?.trim())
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
    globalForDb.__nutbMysqlPool = mysql.createPool(buildPoolConfig())
  }
  return globalForDb.__nutbMysqlPool
}

export async function dbQuery<T extends RowDataPacket[]>(
  sql: string,
  params: SqlParam[] = []
): Promise<T> {
  try {
    const pool = getPool()
    const [rows] = await pool.query<T>(sql, params)
    return rows
  } catch (error) {
    if (error instanceof Error && error.name === 'DatabaseConfigurationError') {
      throw error
    }
    const message = error instanceof Error ? error.message : 'Database query failed'
    throw new DatabaseConnectionError(message, error)
  }
}

export async function dbQueryOne<T extends RowDataPacket>(
  sql: string,
  params: SqlParam[] = []
): Promise<T | null> {
  const rows = await dbQuery<T[]>(sql, params)
  return rows[0] ?? null
}

export async function dbExecute(
  sql: string,
  params: SqlParam[] = []
): Promise<ResultSetHeader> {
  try {
    const pool = getPool()
    const [result] = await pool.query<ResultSetHeader>(sql, params)
    return result
  } catch (error) {
    if (error instanceof Error && error.name === 'DatabaseConfigurationError') {
      throw error
    }
    const message = error instanceof Error ? error.message : 'Database execution failed'
    throw new DatabaseConnectionError(message, error)
  }
}

// Aliases kept for existing repository compatibility
export const queryRows = dbQuery
export const queryOne = dbQueryOne
export const executeSql = dbExecute

export interface TxContext {
  connection: PoolConnection
  queryRows: <T extends RowDataPacket[]>(sql: string, params?: SqlParam[]) => Promise<T>
  queryOne: <T extends RowDataPacket>(sql: string, params?: SqlParam[]) => Promise<T | null>
  execute: (sql: string, params?: SqlParam[]) => Promise<ResultSetHeader>
}

export async function withTransaction<T>(fn: (tx: TxContext) => Promise<T>): Promise<T> {
  const pool = getPool()
  let connection: PoolConnection
  try {
    connection = await pool.getConnection()
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Failed to acquire database connection'
    throw new DatabaseConnectionError(message, error)
  }

  try {
    await connection.beginTransaction()

    const tx: TxContext = {
      connection,
      async queryRows<R extends RowDataPacket[]>(sql: string, params: SqlParam[] = []) {
        const [rows] = await connection.query<R>(sql, params)
        return rows
      },
      async queryOne<R extends RowDataPacket>(sql: string, params: SqlParam[] = []): Promise<R | null> {
        const [rows] = await connection.query<R[]>(sql, params)
        return rows[0] ?? null
      },
      async execute(sql: string, params: SqlParam[] = []) {
        const [result] = await connection.query<ResultSetHeader>(sql, params)
        return result
      },
    }

    const result = await fn(tx)
    await connection.commit()
    return result
  } catch (error) {
    await connection.rollback().catch(() => undefined)
    throw error
  } finally {
    connection.release()
  }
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

