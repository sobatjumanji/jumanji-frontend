import { database } from './db'

const sojiRows = () => database()`
  FROM photo_portal.people
  WHERE role = 'soji'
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
    portrait: uploaded_at ? `/api/soji-photo/${id}` : undefined,
  }))
}

export async function getPublicSojiPhoto(id: string) {
  const sql = database()
  const [person] = await sql<{ drive_file_id: string | null; r2_object_key: string | null }[]>`
    SELECT drive_file_id, r2_object_key ${sojiRows()}
    AND id = ${id} AND uploaded_at IS NOT NULL
  `
  return person
}
