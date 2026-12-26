import fs from 'node:fs'
import path from 'node:path'
import dotenv from 'dotenv'

export function loadDatabaseEnv() {
  const root = process.cwd()
  const envLocal = path.join(root, '.env.local')
  const envDefault = path.join(root, '.env')

  if (fs.existsSync(envLocal)) {
    dotenv.config({ path: envLocal, override: false })
  }
  if (fs.existsSync(envDefault)) {
    dotenv.config({ path: envDefault, override: false })
  }
}

export function splitSqlStatements(sql: string): string[] {
  const cleaned = sql
    .split('\n')
    .filter((line) => !line.trimStart().startsWith('--'))
    .join('\n')

  return cleaned
    .split(/;\s*(?:\r?\n|$)/)
    .map((stmt) => stmt.trim())
    .filter((stmt) => stmt.length > 0)
}
