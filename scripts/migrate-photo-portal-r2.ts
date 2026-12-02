import { createHash } from 'node:crypto'
import { database, type Role } from '../features/photo-portal/server/db'
import { driveDownload } from '../features/photo-portal/server/drive'
import { r2Config, r2Delete, r2Get, r2Put } from '../features/photo-portal/server/r2'

type Source = { id: string; role: Role; drive_file_id: string }
type Sql = ReturnType<typeof database>
const batchSize = 100
const maxPhotoBytes = 3 * 1024 * 1024 // Existing portal upload limit.

class BodyError extends Error {}

async function readBytes(response: Response, max: number) {
  if (response.status !== 200 || !response.body) {
    await response.body?.cancel().catch(() => {})
    throw new BodyError(`expected a full download (HTTP ${response.status})`)
  }
  const reader = response.body.getReader()
  const chunks: Uint8Array[] = []
  let size = 0
  try {
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > max) throw new BodyError('download exceeds the expected size')
      chunks.push(value)
    }
  } finally {
    await reader.cancel().catch(() => {})
    reader.releaseLock()
  }
  if (!size) throw new BodyError('empty download')
  return Buffer.concat(chunks, size)
}

async function report(sql: Sql) {
  const rows = await sql<{ role: Role; drive: string; r2: string; empty: string }[]>`
    SELECT role,
           count(*) FILTER (WHERE drive_file_id IS NOT NULL) AS drive,
           count(*) FILTER (WHERE r2_object_key IS NOT NULL) AS r2,
           count(*) FILTER (WHERE uploaded_at IS NULL) AS empty
    FROM photo_portal.people
    GROUP BY role
    ORDER BY role
  `
  let remaining = 0
  for (const { role, drive, r2, empty } of rows) {
    console.log(`${role}: Drive=${drive} R2=${r2} No photo=${empty}`)
    remaining += Number(drive)
  }
  console.log(`Remaining Drive photos: ${remaining}`)
  return remaining
}

async function reconcile(sql: Sql, id: string, key: string) {
  return sql.begin(async (tx) => {
    await tx`SET LOCAL idle_in_transaction_session_timeout = '40s'`
    const [current] = await tx<{ r2_object_key: string | null }[]>`
      SELECT r2_object_key FROM photo_portal.people WHERE id = ${id} FOR UPDATE
    `
    // Never delete a referenced object, including after an ambiguous COMMIT.
    if (current?.r2_object_key === key) return 'saved' as const
    await r2Delete(key)
    return 'removed' as const
  })
}

async function migrate(sql: Sql, { id, role, drive_file_id: driveId }: Source) {
  const digest = createHash('sha256').update(driveId).digest('hex')
  const key = `photo-portal/migrated/${id}/${digest}`
  const mime = role === 'soji' ? 'image/jpeg' : 'image/png'
  let phase = 'Drive download'
  let attemptedPut = false
  try {
    // Do not hold a row lock during Drive OAuth or download.
    const data = await readBytes(await driveDownload(driveId), maxPhotoBytes)
    phase = 'locking the source row'
    return await sql.begin(async (tx) => {
      // The two R2 requests each have a 12s timeout. Hold only this row, and
      // fail fast if the portal or another migration already holds the lock.
      await tx`SET LOCAL idle_in_transaction_session_timeout = '40s'`
      const [current] = await tx`
        SELECT id FROM photo_portal.people
        WHERE id = ${id} AND drive_file_id = ${driveId} AND role = ${role}
          AND r2_object_key IS NULL
        FOR UPDATE NOWAIT
      `
      if (!current) return 'skipped' as const

      phase = 'R2 upload'
      attemptedPut = true
      await r2Put(key, data, mime)
      phase = 'R2 verification'
      const copy = await r2Get(key)
      const downloaded = await readBytes(copy, data.byteLength)
      if (!data.equals(downloaded)) throw new BodyError('downloaded bytes do not match Drive')
      if (copy.headers.get('content-type') !== mime) throw new BodyError('copy has the wrong content type')

      phase = 'switching the database row'
      await tx`
        UPDATE photo_portal.people
        SET r2_object_key = ${key}, drive_file_id = NULL
        WHERE id = ${id}
      `
      phase = 'committing the database switch'
      return 'migrated' as const
    })
  } catch (error) {
    let cleanupPending = false
    if (attemptedPut) {
      try {
        if (await reconcile(sql, id, key) === 'saved') return 'migrated' as const
      } catch {
        cleanupPending = true
      }
    }
    // Never print SDK/SQL errors: they can contain connection strings, URLs or parameters.
    const reason = error instanceof BodyError ? ` (${error.message})` : ''
    const cleanup = cleanupPending ? '; R2 cleanup could not be confirmed' : ''
    console.error(`Photo ${id}: failed during ${phase}${reason}${cleanup}`)
    return 'failed' as const
  }
}

async function main(args: string[]) {
  if (args.length === 1 && (args[0] === '--help' || args[0] === '-h')) {
    console.log('Usage: pnpm photo:migrate-r2 [--apply] (default: read-only report)')
    return
  }
  const apply = args.length === 1 && args[0] === '--apply'
  if (args.length && !apply) {
    console.error('Invalid arguments. Use --help for usage.')
    process.exitCode = 2
    return
  }

  let phase = 'connecting to PostgreSQL'
  let sql: Sql | undefined
  let interrupted = false
  const stop = () => { interrupted = true }
  if (apply) {
    process.on('SIGINT', stop)
    process.on('SIGTERM', stop)
  }
  try {
    sql = database()
    phase = 'counting photos (check that the storage schema migration is installed)'
    console.log(apply ? 'Before migration:' : 'Read-only photo migration report:')
    const remaining = await report(sql)
    if (!apply || !remaining) return

    const totals = { migrated: 0, skipped: 0, failed: 0 }
    try {
      phase = 'validating R2 configuration'
      r2Config()
      let cursor: string | null = null
      while (!interrupted) {
        phase = 'listing Drive-backed rows'
        const sources: Source[] = await sql<Source[]>`
          SELECT id, role, drive_file_id FROM photo_portal.people
          WHERE drive_file_id IS NOT NULL AND r2_object_key IS NULL
            AND (${cursor}::uuid IS NULL OR id > ${cursor}::uuid)
          ORDER BY id LIMIT ${batchSize}
        `
        if (!sources.length) break
        for (const source of sources) {
          if (interrupted) break
          totals[await migrate(sql, source)]++
          cursor = source.id
        }
      }
    } catch {
      console.error(`Migration stopped while ${phase}.`)
      process.exitCode = 1
    }
    console.log(`Migrated=${totals.migrated} Skipped=${totals.skipped} Failed=${totals.failed}`)
    if (interrupted) console.log('Interrupted; the current photo was allowed to finish.')
    phase = 'recounting remaining photos'
    if (totals.failed || interrupted) process.exitCode = 1
    if (await report(sql)) process.exitCode = 1
  } catch {
    console.error(`Migration stopped while ${phase}.`)
    process.exitCode = 1
  } finally {
    if (sql) await sql.end({ timeout: 5 })
    if (apply) {
      process.off('SIGINT', stop)
      process.off('SIGTERM', stop)
    }
  }
}

void main(process.argv.slice(2)).catch(() => {
  console.error('Migration stopped while closing the database connection.')
  process.exitCode = 1
})
