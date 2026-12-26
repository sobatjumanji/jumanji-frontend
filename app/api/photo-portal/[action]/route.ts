import { randomUUID } from 'node:crypto'
import { revalidateTag } from 'next/cache'
import {
  campusSecret, clearSession, equals, limitAccess, requireAdmin, requireParticipant,
  requireUploadsOpen, sessionScope, setSession,
} from '@/features/photo-portal/server/auth'
import { isDefaultPhotoAdjust, normalizePhotoAdjust } from '@/features/photo-portal/photo-adjust'
import { validScope } from '@/features/photo-portal/server/scopes'
import { database, personJson, roster, type PersonRow, type Role } from '@/features/photo-portal/server/db'
import { driveDownload, driveTrash } from '@/features/photo-portal/server/drive'
import { R2ResponseError, r2Delete, r2Get, r2Put } from '@/features/photo-portal/server/r2'
import { checkOrigin, input, personId, PortalError, reply, requiredEnv, text } from '@/features/photo-portal/server/http'
import { checkedPhoto, photoForm } from '@/features/photo-portal/server/images'
import { botBlockedMessage, isBlockedBot } from '@/lib/bot-id'

export const maxDuration = 60

type Context = RouteContext<'/api/photo-portal/[action]'>
const campusRoles = new Set(['soji', 'koji'])
const invalidateCampusDelegation = (scope: string) => {
  if (scope !== 'panitia') {
    revalidateTag(`campus-delegation-${scope}`, { expire: 0 })
  }
}
const methods: Record<string, string> = {
  session: 'GET', access: 'POST', leave: 'POST', preview: 'GET', upload: 'POST, DELETE',
  'remove-photo': 'DELETE',
  admin: 'GET', 'admin-access': 'POST', 'admin-leave': 'POST', roster: 'POST, PATCH, DELETE',
  adjust: 'PATCH',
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
      case 'adjust':
        return await adjustPhoto(request)
      case 'preview':
        return await previewPhoto(request)
      case 'upload':
        if (request.method === 'POST') return await submitPhoto(request)
        await requireAdmin()
        return await removePhoto(request, null)
      case 'remove-photo':
        return await removePhoto(request, await requireParticipant())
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

async function previewPhoto(request: Request) {
  const params = new URL(request.url).searchParams
  const admin = params.get('admin') === '1'
  if (admin) await requireAdmin()
  const scope = admin ? null : await requireParticipant()
  const id = personId(params.get('personId'))
  const sql = database()
  const [person] = await sql<Pick<PersonRow, 'role' | 'drive_file_id' | 'r2_object_key'>[]>`
    SELECT role, drive_file_id, r2_object_key FROM photo_portal.people
    WHERE id = ${id} AND uploaded_at IS NOT NULL ${scope ? sql`AND scope = ${scope}` : sql``}
  `
  if (!person) throw new PortalError(404, 'Foto tersimpan tidak ditemukan.')

  const photo = person.r2_object_key ? await r2Get(person.r2_object_key) : await driveDownload(person.drive_file_id!)
  const mime = person.role === 'soji' ? 'image/jpeg' : 'image/png'
  if (!photo.ok || !photo.body || photo.headers.get('content-type')?.split(';')[0] !== mime) {
    await photo.body?.cancel()
    if (photo.status === 404) throw new PortalError(404, 'Foto tersimpan tidak ditemukan.')
    throw new Error(`Photo preview failed (${photo.status})`)
  }
  return new Response(photo.body, {
    headers: {
      'Cache-Control': 'private, no-store',
      'Content-Type': mime,
      'Cross-Origin-Resource-Policy': 'same-origin',
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  })
}

async function submitPhoto(request: Request) {
  const scope = await requireParticipant()
  requireUploadsOpen()
  const form = await photoForm(request)
  const id = personId(form.get('personId'))
  const campusDetail = scope === 'panitia' ? null : text(form.get('detail'))
  const sql = database()
  let objectKey: string | undefined
  let step = 'load-roster-entry'
  try {
    const person = await sql.begin(async (tx) => {
      const [current] = await tx<PersonRow[]>`
        SELECT * FROM photo_portal.people WHERE id = ${id} AND scope = ${scope} FOR UPDATE
      `
      if (!current) throw new PortalError(404, 'Nama tidak ditemukan dalam daftar ini.')
      if (current.uploaded_at) throw new PortalError(409, 'Foto sudah ada. Hapus foto lama sebelum mengunggah ulang.')
      step = 'validate-image'
      const { data, mime } = await checkedPhoto(form.get('photo'), current.role)
      step = 'write-r2-object'
      objectKey = `photos/${id}/${randomUUID()}.${mime === 'image/jpeg' ? 'jpg' : 'png'}`
      await r2Put(objectKey, data, mime)
      step = 'save-photo-reference'
      const [updated] = await tx<PersonRow[]>`
        UPDATE photo_portal.people
        SET detail = ${campusDetail ?? current.detail}, uploaded_at = now(), r2_object_key = ${objectKey},
          soji_public = ${current.role === 'soji' && form.get('publishSoji') === 'true'}
        WHERE id = ${id} RETURNING *
      `
      step = 'commit-photo-reference'
      return updated
    })
    step = 'format-upload-response'
    invalidateCampusDelegation(person.scope)
    return reply({ person: personJson(person) }, 201)
  } catch (error) {
    if (!(error instanceof PortalError)) {
      const cause = (error as { cause?: { code?: unknown } } | null)?.cause?.code
      const networkCode = typeof cause === 'string' && /^(?:UND_ERR_[A-Z_]+|EAI_AGAIN|ENOTFOUND|ECONNRESET|ECONNREFUSED|ETIMEDOUT)$/.test(cause)
        ? cause : undefined
      console.error('Photo upload failed', {
        step,
        r2Status: error instanceof R2ResponseError ? error.status : undefined,
        timedOut: error instanceof Error && error.name === 'TimeoutError',
        networkCode,
      })
    }
    if (objectKey) {
      try {
        // Check the row before cleanup in case PostgreSQL committed but the connection dropped.
        const [saved] = await sql`SELECT 1 FROM photo_portal.people WHERE r2_object_key = ${objectKey}`
        if (!saved) await r2Delete(objectKey)
      } catch {
        console.error('Photo portal could not reconcile an interrupted upload')
      }
    }
    throw error
  }
}

async function removePhoto(request: Request, scope: string | null) {
  const data = await input(request)
  const id = personId(data.id)
  if (scope !== null && typeof data.uploadedAt !== 'string') {
    throw new PortalError(400, 'Status unggahan tidak valid.')
  }
  const sql = database()
  const person = await sql.begin(async (tx) => {
    const [current] = await tx<PersonRow[]>`
      SELECT * FROM photo_portal.people WHERE id = ${id}
      ${scope !== null ? tx`AND scope = ${scope}` : tx``} FOR UPDATE
    `
    if (!current) throw new PortalError(404, 'Nama tidak ditemukan.')
    if (!current.uploaded_at) return current
    if (scope !== null && current.uploaded_at.toISOString() !== data.uploadedAt) {
      throw new PortalError(409, 'Foto sudah berubah. Periksa status terbaru sebelum menghapus.')
    }
    if (current.r2_object_key) await r2Delete(current.r2_object_key)
    else if (current.drive_file_id) await driveTrash(current.drive_file_id)
    const [updated] = await tx<PersonRow[]>`
      UPDATE photo_portal.people
      SET uploaded_at = null, drive_file_id = null, r2_object_key = null, soji_public = false,
        photo_adjust = null
      WHERE id = ${id} RETURNING *
    `
    return updated
  })
  invalidateCampusDelegation(person.scope)
  return reply({ person: personJson(person) })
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
    invalidateCampusDelegation(person.scope)
    return reply({ person: personJson(person) }, 201)
  }
  const id = personId(data.id)
  if (request.method === 'PATCH') {
    const name = text(data.name)
    const detail = text(data.detail, 120, true)
    const [person] = await sql<PersonRow[]>`
      UPDATE photo_portal.people SET name = ${name}, detail = ${detail} WHERE id = ${id} RETURNING *
    `
    if (!person) throw new PortalError(404, 'Nama tidak ditemukan.')
    invalidateCampusDelegation(person.scope)
    return reply({ person: personJson(person) })
  }
  const [person] = await sql<{ id: string; scope: string }[]>`DELETE FROM photo_portal.people WHERE id = ${id} AND uploaded_at IS NULL RETURNING id, scope`
  if (!person) {
    const [current] = await sql`SELECT id FROM photo_portal.people WHERE id = ${id}`
    if (current) throw new PortalError(409, 'Hapus foto orang ini terlebih dahulu.')
    throw new PortalError(404, 'Nama tidak ditemukan.')
  }
  invalidateCampusDelegation(person.scope)
  return reply({ ok: true })
}

async function adjustPhoto(request: Request) {
  await requireAdmin()
  const data = await input(request)
  const id = personId(data.id)
  let stored = null
  if (data.adjust !== null) {
    const normalized = normalizePhotoAdjust(data.adjust)
    if (!normalized) throw new PortalError(400, 'Pengaturan foto tidak valid.')
    if (!isDefaultPhotoAdjust(normalized)) stored = normalized
  }
  const sql = database()
  try {
    const [person] = await sql<PersonRow[]>`
      UPDATE photo_portal.people
      SET photo_adjust = ${stored ? sql.json(stored) : null}
      WHERE id = ${id} AND role IN ('panitia', 'koji') AND uploaded_at IS NOT NULL
      RETURNING *
    `
    if (!person) {
      const [current] = await sql<Pick<PersonRow, 'role' | 'uploaded_at'>[]>`
        SELECT role, uploaded_at FROM photo_portal.people WHERE id = ${id}
      `
      if (!current) throw new PortalError(404, 'Nama tidak ditemukan.')
      if (current.role !== 'panitia' && current.role !== 'koji') {
        throw new PortalError(400, 'Pengaturan foto hanya tersedia untuk panitia dan Koji.')
      }
      throw new PortalError(409, 'Peserta ini belum mengunggah foto.')
    }
    invalidateCampusDelegation(person.scope)
    return reply({ person: personJson(person) })
  } catch (error) {
    const code = (error as { code?: unknown } | null)?.code
    if (code === '42703') {
      throw new PortalError(503, 'Kolom pengaturan foto belum tersedia di basis data. Jalankan migrasi 010 terlebih dahulu.')
    }
    throw error
  }
}

export const GET = handle
export const POST = handle
export const PATCH = handle
export const DELETE = handle
