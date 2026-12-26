import { normalizePhotoAdjust, type PhotoAdjust } from '../photo-adjust'
import { database } from './db'

export type PublicPanitiaPortrait = {
  id: string
  portrait: string
  adjust: PhotoAdjust | null
}

function publicPanitiaUploads(sql: ReturnType<typeof database>) {
  return sql`
    FROM photo_portal.people
    WHERE scope = 'panitia' AND role = 'panitia' AND uploaded_at IS NOT NULL
      AND (drive_file_id IS NOT NULL OR r2_object_key IS NOT NULL)
  `
}

const photoUrl = (id: string, uploadedAt: Date) => `/api/panitia-photo/${id}?v=${uploadedAt.getTime()}`

export function normalizePanitiaName(name: string) {
  return name.trim().replace(/\s+/g, ' ').toLocaleLowerCase('id')
}

export async function getPublicPanitiaPortraits(): Promise<Map<string, PublicPanitiaPortrait>> {
  const sql = database()
  let rows: { id: string; name: string; uploaded_at: Date; photo_adjust?: unknown }[]
  try {
    rows = await sql<{ id: string; name: string; uploaded_at: Date; photo_adjust: unknown }[]>`
      SELECT id, name, uploaded_at, photo_adjust ${publicPanitiaUploads(sql)}
      ORDER BY uploaded_at DESC, id
    `
  } catch (error) {
    const code = (error as { code?: unknown } | null)?.code
    if (code !== '42703') throw error
    rows = await sql<{ id: string; name: string; uploaded_at: Date }[]>`
      SELECT id, name, uploaded_at ${publicPanitiaUploads(sql)}
      ORDER BY uploaded_at DESC, id
    `
  }

  const portraits = new Map<string, PublicPanitiaPortrait>()
  for (const row of rows) {
    const key = normalizePanitiaName(row.name)
    if (!portraits.has(key)) {
      portraits.set(key, {
        id: row.id,
        portrait: photoUrl(row.id, row.uploaded_at),
        adjust: normalizePhotoAdjust(row.photo_adjust),
      })
    }
  }
  return portraits
}

export async function getPublicPanitiaPhoto(id: string) {
  const sql = database()
  const [person] = await sql<{ drive_file_id: string | null; r2_object_key: string | null }[]>`
    SELECT drive_file_id, r2_object_key ${publicPanitiaUploads(sql)} AND id = ${id}
  `
  return person
}
