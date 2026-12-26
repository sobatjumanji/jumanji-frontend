import postgres from 'postgres'
import { normalizePhotoAdjust } from '../photo-adjust'
import { r2PublicUrl } from './r2'
import { photoScopeSlugs } from './scopes'
import { supabasePoolerCa } from './supabase-ca'

let db: ReturnType<typeof postgres> | undefined

export function createDatabaseClient(max = 4) {
  const url = process.env.DATABASE_URL
  if (!url) throw new Error('DATABASE_URL is not configured')
  const host = new URL(url).hostname
  const isSupabasePooler = /^[a-z0-9-]+\.pooler\.supabase\.com$/i.test(host)
  return postgres(url, {
    max,
    prepare: false,
    connect_timeout: 8,
    idle_timeout: 20,
    ...(isSupabasePooler
      ? { ssl: { ca: supabasePoolerCa, rejectUnauthorized: true } }
      : process.env.VERCEL ? { ssl: 'verify-full' as const } : {}),
    connection: { application_name: 'jumanji-photo-portal', statement_timeout: 12_000 },
  })
}

export function database() {
  if (!db) {
    db = createDatabaseClient(4)
  }
  return db
}

export type Role = 'soji' | 'koji' | 'panitia'

export type PersonRow = {
  id: string
  scope: string
  role: Role
  name: string
  detail: string
  uploaded_at: Date | null
  drive_file_id: string | null
  r2_object_key: string | null
  photo_adjust?: unknown
}

type ProfileRow = Omit<PersonRow, 'drive_file_id'>

export function personJson(row: ProfileRow) {
  return {
    id: row.id,
    scope: row.scope,
    role: row.role,
    name: row.name,
    detail: row.detail,
    uploadedAt: row.uploaded_at?.toISOString() ?? null,
    photoUrl: row.r2_object_key ? r2PublicUrl(row.r2_object_key) : null,
    photoAdjust: normalizePhotoAdjust(row.photo_adjust),
  }
}

export async function roster(scope?: string) {
  const sql = database()
  try {
    const rows = await sql<ProfileRow[]>`
      SELECT id, scope, role, name, detail, uploaded_at, r2_object_key, photo_adjust
      FROM photo_portal.people
      ${scope ? sql`WHERE scope = ${scope}` : sql`WHERE scope IN ${sql(photoScopeSlugs)}`}
      ORDER BY scope, CASE role WHEN 'koji' THEN 0 ELSE 1 END, lower(name), id
    `
    return rows.map(personJson)
  } catch (error) {
    const code = (error as { code?: unknown } | null)?.code
    if (code !== '42703') throw error
    const rows = await sql<ProfileRow[]>`
      SELECT id, scope, role, name, detail, uploaded_at, r2_object_key
      FROM photo_portal.people
      ${scope ? sql`WHERE scope = ${scope}` : sql`WHERE scope IN ${sql(photoScopeSlugs)}`}
      ORDER BY scope, CASE role WHEN 'koji' THEN 0 ELSE 1 END, lower(name), id
    `
    return rows.map(personJson)
  }
}
