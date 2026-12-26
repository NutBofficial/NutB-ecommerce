import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise'
import { DatabaseConnectionError, getPool } from './connection'

export type SqlParam = string | number | boolean | Date | Buffer | null

export async function queryRows<T extends RowDataPacket[]>(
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

export async function queryOne<T extends RowDataPacket>(
  sql: string,
  params: SqlParam[] = []
): Promise<T | null> {
  const rows = await queryRows<T[]>(sql, params)
  return rows[0] ?? null
}

export async function executeSql(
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
