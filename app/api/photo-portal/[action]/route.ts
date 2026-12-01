import {
  campusSecret, clearSession, equals, limitAccess, requireAdmin, requireParticipant,
  requireUploadsOpen, sessionScope, setSession,
} from '@/features/photo-portal/server/auth'
import { validScope } from '@/features/photo-portal/server/scopes'
import { database, personJson, roster, type PersonRow, type Role } from '@/features/photo-portal/server/db'
import { driveFileId, driveTrash, driveUpload } from '@/features/photo-portal/server/drive'
import { checkOrigin, input, personId, PortalError, reply, requiredEnv, text } from '@/features/photo-portal/server/http'
import { checkedPhoto, photoForm } from '@/features/photo-portal/server/images'
import { botBlockedMessage, isBlockedBot } from '@/lib/bot-id'

export const maxDuration = 60

type Context = RouteContext<'/api/photo-portal/[action]'>
const campusRoles = new Set(['soji', 'koji'])
const methods: Record<string, string> = {
  session: 'GET', access: 'POST', leave: 'POST', upload: 'POST, DELETE',
  admin: 'GET', 'admin-access': 'POST', 'admin-leave': 'POST', roster: 'POST, PATCH, DELETE',
}

async function handle(request: Request, context: Context) {
  const { action } = await context.params
  try {
    if (!Object.hasOwn(methods, action)) throw new PortalError(404, 'Halaman tidak ditemukan.')
    if (!methods[action].split(', ').includes(request.method)) {
      const response = reply({ error: 'Metode permintaan tidak didukung.' }, 405)
      response.headers.set('Allow', methods[action])
      return response
    }
    if (request.method !== 'GET') checkOrigin(request)
    if ((action === 'access' || action === 'admin-access') && await isBlockedBot()) {
      return reply({ error: botBlockedMessage }, 403)
    }

    switch (action) {
      case 'session': {
        const scope = await sessionScope('participant')
        return reply({ scope, people: scope ? await roster(scope) : [] })
      }
      case 'access': {
        requireUploadsOpen()
        const data = await input(request)
        const scope = text(data.scope, 32)
        const secret = text(data.secret, 160)
        if (!validScope(scope)) throw new PortalError(400, 'Pilihan akses tidak valid.')
        await limitAccess(request, scope)
        const expected = campusSecret(scope)
        if (!expected || !equals(secret, expected)) throw new PortalError(401, 'Kode akses tidak cocok.')
        const people = await roster(scope)
        await setSession('participant', scope)
        return reply({ scope, people })
      }
      case 'leave': {
        await clearSession('participant')
        return reply({ ok: true })
      }
      case 'admin': {
        await requireAdmin()
        return reply({ people: await roster() })
      }
      case 'admin-access': {
        const data = await input(request)
        const username = text(data.username, 120)
        const password = text(data.password, 160)
        await limitAccess(request, 'admin')
        if (!equals(JSON.stringify([username, password]), JSON.stringify([
          requiredEnv('PHOTO_ADMIN_USERNAME'), requiredEnv('PHOTO_ADMIN_PASSWORD'),
        ]))) throw new PortalError(401, 'Nama pengguna atau kata sandi tidak cocok.')
        const people = await roster()
        await setSession('admin', 'admin')
        return reply({ people })
      }
      case 'admin-leave': {
        await clearSession('admin')
        return reply({ ok: true })
      }
      case 'roster':
        return await changeRoster(request)
      case 'upload':
        return request.method === 'DELETE' ? await removePhoto(request) : await submitPhoto(request)
      default:
        throw new PortalError(404, 'Halaman tidak ditemukan.')
    }
  } catch (error) {
    if (error instanceof PortalError) return reply({ error: error.message }, error.status)
    const code = (error as { code?: unknown } | null)?.code
    if (code === '23505') return reply({ error: 'Data ini sudah terdaftar. Tiap kampus hanya bisa punya satu Koji.' }, 409)
    console.error('Photo portal request failed', { action, code: typeof code === 'string' ? code : undefined })
    return reply({ error: 'Layanan foto sedang bermasalah. Coba lagi atau hubungi Panitia.' }, 503)
  }
}

async function submitPhoto(request: Request) {
  const scope = await requireParticipant()
  requireUploadsOpen()
  const form = await photoForm(request)
  const id = personId(form.get('personId'))
  const campusDetail = scope === 'panitia' ? null : text(form.get('detail'))
  const sql = database()
  let driveId: string | undefined
  try {
    const person = await sql.begin(async (tx) => {
      const [current] = await tx<PersonRow[]>`
        SELECT * FROM photo_portal.people WHERE id = ${id} AND scope = ${scope} FOR UPDATE
      `
      if (!current) throw new PortalError(404, 'Nama tidak ditemukan dalam daftar ini.')
      if (current.drive_file_id) throw new PortalError(409, 'Foto sudah ada. Hubungi Panitia jika ingin menggantinya.')
      const { data, mime } = await checkedPhoto(form.get('photo'), current.role)
      driveId = await driveFileId()
      await driveUpload(driveId, data, mime, scope, current.role, id)
      const [updated] = await tx<PersonRow[]>`
        UPDATE photo_portal.people SET detail = ${campusDetail ?? current.detail}, uploaded_at = now(), drive_file_id = ${driveId}
        WHERE id = ${id} RETURNING *
      `
      return updated
    })
    return reply({ person: personJson(person) }, 201)
  } catch (error) {
    if (driveId) {
      try {
        // Check the row before cleanup in case PostgreSQL committed but the connection dropped.
        const [saved] = await sql`SELECT 1 FROM photo_portal.people WHERE drive_file_id = ${driveId}`
        if (!saved) await driveTrash(driveId)
      } catch {
        console.error('Photo portal could not reconcile an interrupted upload', { id, driveId })
      }
    }
    throw error
  }
}

async function removePhoto(request: Request) {
  await requireAdmin()
  const id = personId((await input(request)).id)
  const sql = database()
  const person = await sql.begin(async (tx) => {
    const [current] = await tx<PersonRow[]>`SELECT * FROM photo_portal.people WHERE id = ${id} FOR UPDATE`
    if (!current) throw new PortalError(404, 'Nama tidak ditemukan.')
    if (!current.drive_file_id) return current
    await driveTrash(current.drive_file_id)
    const [updated] = await tx<PersonRow[]>`
      UPDATE photo_portal.people SET uploaded_at = null, drive_file_id = null WHERE id = ${id} RETURNING *
    `
    return updated
  })
  return reply({ person: personJson(person, true) })
}

async function changeRoster(request: Request) {
  await requireAdmin()
  const data = await input(request)
  const sql = database()
  if (request.method === 'POST') {
    const scope = text(data.scope, 32)
    const role = text(data.role, 16)
    if (!validScope(scope) || !(scope === 'panitia' ? role === 'panitia' : campusRoles.has(role))) {
      throw new PortalError(400, 'Peran tidak sesuai dengan kelompok yang dipilih.')
    }
    const name = text(data.name)
    const detail = text(data.detail, 120, true)
    const [person] = await sql<PersonRow[]>`
      INSERT INTO photo_portal.people (scope, role, name, detail)
      VALUES (${scope}, ${role as Role}, ${name}, ${detail}) RETURNING *
    `
    return reply({ person: personJson(person, true) }, 201)
  }
  const id = personId(data.id)
  if (request.method === 'PATCH') {
    const name = text(data.name)
    const detail = text(data.detail, 120, true)
    const [person] = await sql<PersonRow[]>`
      UPDATE photo_portal.people SET name = ${name}, detail = ${detail} WHERE id = ${id} RETURNING *
    `
    if (!person) throw new PortalError(404, 'Nama tidak ditemukan.')
    return reply({ person: personJson(person, true) })
  }
  const [person] = await sql`DELETE FROM photo_portal.people WHERE id = ${id} AND drive_file_id IS NULL RETURNING id`
  if (!person) {
    const [current] = await sql`SELECT id FROM photo_portal.people WHERE id = ${id}`
    if (current) throw new PortalError(409, 'Hapus foto orang ini terlebih dahulu.')
    throw new PortalError(404, 'Nama tidak ditemukan.')
  }
  return reply({ ok: true })
}

export const GET = handle
export const POST = handle
export const PATCH = handle
export const DELETE = handle
