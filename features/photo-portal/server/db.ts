import postgres from 'postgres'
import { photoScopeSlugs } from './scopes'
import { supabasePoolerCa } from './supabase-ca'

let db: ReturnType<typeof postgres> | undefined

export function database() {
  if (!db) {
    const url = process.env.DATABASE_URL
    if (!url) throw new Error('DATABASE_URL is not configured')
    const host = new URL(url).hostname
    const isSupabasePooler = /^[a-z0-9-]+\.pooler\.supabase\.com$/i.test(host)
    db = postgres(url, {
      max: 2,
      prepare: false,
      connect_timeout: 8,
      idle_timeout: 20,
      ...(isSupabasePooler
        ? { ssl: { ca: supabasePoolerCa, rejectUnauthorized: true } }
        : process.env.VERCEL ? { ssl: 'verify-full' as const } : {}),
      connection: { application_name: 'jumanji-photo-portal', statement_timeout: 12_000 },
    })
  }
  return db
}

export type Role = 'soji' | 'koji' | 'minji' | 'panji' | 'pacil' | 'koorwil'

export type PersonRow = {
  id: string
  scope: string
  role: Role
  name: string
  detail: string
  uploaded_at: Date | null
  drive_file_id: string | null
}

export function personJson(row: PersonRow, admin = false) {
  return {
    id: row.id,
    scope: row.scope,
    role: row.role,
    name: row.name,
    detail: row.detail,
    uploadedAt: row.uploaded_at?.toISOString() ?? null,
    ...(admin ? { driveFileId: row.drive_file_id } : {}),
  }
}

export async function roster(scope?: string) {
  const sql = database()
  const rows = await sql<PersonRow[]>`
    SELECT id, scope, role, name, detail, uploaded_at, drive_file_id
    FROM photo_portal.people
    ${scope ? sql`WHERE scope = ${scope}` : sql`WHERE scope IN ${sql(photoScopeSlugs)}`}
    ORDER BY scope, CASE role WHEN 'koji' THEN 0 ELSE 1 END, lower(name), id
  `
  return rows.map((row) => personJson(row, !scope))
}
