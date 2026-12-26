import { cacheLife, cacheTag } from 'next/cache'
import { normalizePhotoAdjust, type PhotoAdjust } from '../photo-adjust'
import { createDatabaseClient, database } from './db'
import { photoScopeSlugs } from './scopes'

export type PublicKoji = {
  id: string
  name: string
  major?: string
  portrait?: string
  photoAdjust: PhotoAdjust | null
}

export type PublicSojiMember = {
  id: string
  name: string
  major?: string
  portrait: string
}

export type CampusDelegationData = {
  koji: PublicKoji | null
  soji: PublicSojiMember[]
}

const validCampusScopes = new Set<string>(photoScopeSlugs.filter((scope) => scope !== 'panitia'))

const kojiPhotoUrl = (id: string, uploadedAt: Date) => `/api/koji-photo/${id}?v=${uploadedAt.getTime()}`
const sojiPhotoUrl = (id: string, uploadedAt: Date) => `/api/soji-photo/${id}?v=${uploadedAt.getTime()}`

type DelegationRow = {
  id: string
  role: 'koji' | 'soji'
  name: string
  detail: string
  uploaded_at: Date | null
  drive_file_id: string | null
  r2_object_key: string | null
  photo_adjust?: unknown
}

async function queryCampusDelegation(scope: string): Promise<CampusDelegationData> {
  if (!process.env.DATABASE_URL || !validCampusScopes.has(scope)) {
    return { koji: null, soji: [] }
  }
  const oneShot = process.env.NEXT_PHASE === 'phase-production-build'
  const sql = oneShot ? createDatabaseClient(1) : database()
  let rows: DelegationRow[]
  try {
    try {
      rows = await sql<DelegationRow[]>`
        SELECT id, role, name, detail, uploaded_at, drive_file_id, r2_object_key, photo_adjust
        FROM photo_portal.people
        WHERE scope = ${scope}
          AND (
            role = 'koji'
            OR (
              role = 'soji'
              AND soji_public
              AND uploaded_at IS NOT NULL
              AND (drive_file_id IS NOT NULL OR r2_object_key IS NOT NULL)
            )
          )
        ORDER BY CASE role WHEN 'koji' THEN 0 ELSE 1 END, lower(name), id
      `
    } catch (error) {
      const code = (error as { code?: unknown } | null)?.code
      if (code !== '42703') throw error
      rows = await sql<DelegationRow[]>`
        SELECT id, role, name, detail, uploaded_at, drive_file_id, r2_object_key
        FROM photo_portal.people
        WHERE scope = ${scope}
          AND (
            role = 'koji'
            OR (
              role = 'soji'
              AND soji_public
              AND uploaded_at IS NOT NULL
              AND (drive_file_id IS NOT NULL OR r2_object_key IS NOT NULL)
            )
          )
        ORDER BY CASE role WHEN 'koji' THEN 0 ELSE 1 END, lower(name), id
      `
    }
  } finally {
    if (oneShot) await sql.end({ timeout: 2 }).catch(() => {})
  }

  let koji: PublicKoji | null = null
  const soji: PublicSojiMember[] = []

  for (const row of rows) {
    if (row.role === 'koji' && !koji) {
      const hasPhoto = Boolean(row.uploaded_at && (row.r2_object_key || row.drive_file_id))
      koji = {
        id: row.id,
        name: row.name,
        major: row.detail || undefined,
        portrait: hasPhoto ? kojiPhotoUrl(row.id, row.uploaded_at!) : undefined,
        photoAdjust: hasPhoto ? normalizePhotoAdjust(row.photo_adjust) : null,
      }
    } else if (row.role === 'soji' && row.uploaded_at) {
      soji.push({
        id: row.id,
        name: row.name,
        major: row.detail || undefined,
        portrait: sojiPhotoUrl(row.id, row.uploaded_at),
      })
    }
  }

  return { koji, soji }
}

export async function getCachedCampusDelegation(scope: string): Promise<CampusDelegationData> {
  'use cache'
  cacheLife('minutes')
  cacheTag('campus-delegation', `campus-delegation-${scope}`)
  return queryCampusDelegation(scope)
}
