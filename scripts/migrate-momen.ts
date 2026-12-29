import { readFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { createDatabaseClient } from '../features/photo-portal/server/db'

async function main() {
  const file = resolve(process.cwd(), 'db/migrations/011-momen.sql')
  const sqlText = await readFile(file, 'utf8')
  const sql = createDatabaseClient(1)
  try {
    await sql.unsafe(sqlText)
    console.log('Migration 011-momen.sql applied successfully.')
  } finally {
    await sql.end({ timeout: 5 })
  }
}

main().catch((error) => {
  console.error('Migration failed:', error)
  process.exit(1)
})
