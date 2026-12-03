import { database } from './db'

const publicUploads = () => database()`
  FROM photo_portal.people
  WHERE role = 'soji' AND soji_public AND uploaded_at IS NOT NULL AND r2_object_key IS NOT NULL
`

export async function getPublicSoji(scope: string) {
  const sql = database()
  const rows = await sql<{ id: string; name: string; detail: string }[]>`
    SELECT id, name, detail ${publicUploads()}
    AND scope = ${scope}
    ORDER BY lower(name), id
  `
  return rows.map(({ id, name, detail }) => ({
    id,
    name,
    major: detail || undefined,
    portrait: `/api/soji-photo/${id}`,
  }))
}

export async function getPublicSojiObjectKey(id: string) {
  const sql = database()
  const [person] = await sql<{ r2_object_key: string }[]>`
    SELECT r2_object_key ${publicUploads()} AND id = ${id}
  `
  return person?.r2_object_key
}
