import { database } from './db'

const sojiRows = () => database()`
  FROM photo_portal.people
  WHERE role = 'soji' AND soji_public AND uploaded_at IS NOT NULL
    AND (drive_file_id IS NOT NULL OR r2_object_key IS NOT NULL)
`

export async function getPublicSoji(scope: string) {
  const sql = database()
  const rows = await sql<{ id: string; name: string; detail: string; uploaded_at: Date | null }[]>`
    SELECT id, name, detail, uploaded_at ${sojiRows()}
    AND scope = ${scope}
    ORDER BY lower(name), id
  `
  return rows.map(({ id, name, detail, uploaded_at }) => ({
    id,
    name,
    major: detail || undefined,
    portrait: uploaded_at ? `/api/soji-photo/${id}?v=${uploaded_at.getTime()}` : undefined,
  }))
}

export async function getCampusPhotoWarmupUrls() {
  const sql = database()
  const rows = await sql<{ id: string; uploaded_at: Date }[]>`
    SELECT id, uploaded_at
    FROM photo_portal.people
    WHERE role = 'soji' AND soji_public AND uploaded_at IS NOT NULL
      AND (drive_file_id IS NOT NULL OR r2_object_key IS NOT NULL)
    ORDER BY scope, lower(name), id
  `
  return rows.map(({ id, uploaded_at }) => `/api/soji-photo/${id}?v=${uploaded_at.getTime()}`)
}

export async function getPublicSojiPhoto(id: string) {
  const sql = database()
  const [person] = await sql<{ drive_file_id: string | null; r2_object_key: string | null }[]>`
    SELECT drive_file_id, r2_object_key ${sojiRows()}
    AND id = ${id} AND uploaded_at IS NOT NULL
  `
  return person
}
