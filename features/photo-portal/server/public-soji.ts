import { database } from './db'
import { photoScopeSlugs } from './scopes'

function publicUploads(sql: ReturnType<typeof database>) {
  return sql`
    FROM photo_portal.people
    WHERE role = 'soji' AND soji_public AND uploaded_at IS NOT NULL
      AND (drive_file_id IS NOT NULL OR r2_object_key IS NOT NULL)
      AND scope IN ${sql(photoScopeSlugs)}
  `
}

const photoUrl = (id: string, uploadedAt: Date) => `/api/soji-photo/${id}?v=${uploadedAt.getTime()}`

export async function getPublicSoji(scope: string) {
  const sql = database()
  const rows = await sql<{ id: string; name: string; detail: string; uploaded_at: Date }[]>`
    SELECT id, name, detail, uploaded_at ${publicUploads(sql)}
    AND scope = ${scope}
    ORDER BY lower(name), id
  `
  return rows.map(({ id, name, detail, uploaded_at }) => ({
    id,
    name,
    major: detail || undefined,
    portrait: photoUrl(id, uploaded_at),
  }))
}

export async function getCampusPhotoWarmupUrls() {
  const sql = database()
  const rows = await sql<{ id: string; uploaded_at: Date }[]>`
    SELECT id, uploaded_at ${publicUploads(sql)}
    ORDER BY scope, lower(name), id
  `
  return rows.map(({ id, uploaded_at }) => photoUrl(id, uploaded_at))
}

export async function getPublicSojiPhoto(id: string) {
  const sql = database()
  const [person] = await sql<{ drive_file_id: string | null; r2_object_key: string | null }[]>`
    SELECT drive_file_id, r2_object_key ${publicUploads(sql)} AND id = ${id}
  `
  return person
}
