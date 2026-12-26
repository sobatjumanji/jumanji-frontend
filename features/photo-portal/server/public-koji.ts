import { normalizePhotoAdjust, type PhotoAdjust } from '../photo-adjust'
import { database } from './db'
import { photoScopeSlugs } from './scopes'

export type PublicKoji = {
  id: string
  name: string
  major?: string
  portrait?: string
  photoAdjust: PhotoAdjust | null
}

function publicKojiUploads(sql: ReturnType<typeof database>) {
  return sql`
    FROM photo_portal.people
    WHERE role = 'koji' AND uploaded_at IS NOT NULL
      AND (drive_file_id IS NOT NULL OR r2_object_key IS NOT NULL)
      AND scope IN ${sql(photoScopeSlugs)}
  `
}

const photoUrl = (id: string, uploadedAt: Date) => `/api/koji-photo/${id}?v=${uploadedAt.getTime()}`

export async function getPublicKoji(scope: string): Promise<PublicKoji | null> {
  const sql = database()
  let row: {
    id: string
    name: string
    detail: string
    uploaded_at: Date | null
    drive_file_id: string | null
    r2_object_key: string | null
    photo_adjust?: unknown
  } | undefined

  try {
    ;[row] = await sql<typeof row[]>`
      SELECT id, name, detail, uploaded_at, drive_file_id, r2_object_key, photo_adjust
      FROM photo_portal.people
      WHERE role = 'koji' AND scope = ${scope}
      LIMIT 1
    `
  } catch (error) {
    const code = (error as { code?: unknown } | null)?.code
    if (code !== '42703') throw error
    ;[row] = await sql<typeof row[]>`
      SELECT id, name, detail, uploaded_at, drive_file_id, r2_object_key
      FROM photo_portal.people
      WHERE role = 'koji' AND scope = ${scope}
      LIMIT 1
    `
  }

  if (!row) return null
  const hasPhoto = Boolean(row.uploaded_at && (row.r2_object_key || row.drive_file_id))
  return {
    id: row.id,
    name: row.name,
    major: row.detail || undefined,
    portrait: hasPhoto ? photoUrl(row.id, row.uploaded_at!) : undefined,
    photoAdjust: hasPhoto ? normalizePhotoAdjust(row.photo_adjust) : null,
  }
}

export async function getPublicKojiPhoto(id: string) {
  const sql = database()
  const [person] = await sql<{ drive_file_id: string | null; r2_object_key: string | null }[]>`
    SELECT drive_file_id, r2_object_key ${publicKojiUploads(sql)} AND id = ${id}
  `
  return person
}
