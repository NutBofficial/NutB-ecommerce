import type { PoolConnection, ResultSetHeader, RowDataPacket } from 'mysql2/promise'
import { DatabaseConnectionError, getPool } from './connection'
import type { SqlParam } from './query'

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
