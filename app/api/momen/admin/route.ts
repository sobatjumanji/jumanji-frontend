import {
  clearAdminSession, limitMomenRate, requireMomenAdmin, setAdminSession, verifyAdminCredentials,
} from '@/features/momen/server/auth'
import { isMomenSchemaMissing, momenDb } from '@/features/momen/server/db'
import { checkMomenOrigin, MomenError, parseText, parseUuid, readJson, reply } from '@/features/momen/server/http'
import { r2Delete } from '@/features/momen/server/images'
import { getAdminMoments } from '@/features/momen/server/queries'
import { botBlockedMessage, isBlockedBot } from '@/lib/bot-id'

export async function GET() {
  try {
    await requireMomenAdmin()
    const moments = await getAdminMoments()
    return reply({ moments })
  } catch (error) {
    if (error instanceof MomenError) return reply({ error: error.message }, error.status)
    console.error('Momen admin GET failed')
    return reply({ error: 'Tidak dapat memuat data.' }, 503)
  }
}

export async function POST(request: Request) {
  try {
    checkMomenOrigin(request)
    if (await isBlockedBot()) return reply({ error: botBlockedMessage }, 403)
    const body = await readJson(request)
    const action = body.action === 'logout' ? 'logout' : 'login'

    if (action === 'logout') {
      await clearAdminSession()
      return reply({ ok: true })
    }

    await limitMomenRate(request, 'admin-login', 8, 40)
    const username = parseText(body.username, 120)
    const password = parseText(body.password, 160)
    if (!verifyAdminCredentials(username, password)) {
      throw new MomenError(401, 'Username atau kata sandi salah.')
    }
    await setAdminSession()
    const moments = await getAdminMoments()
    return reply({ moments })
  } catch (error) {
    if (error instanceof MomenError) return reply({ error: error.message }, error.status)
    console.error('Momen admin POST failed')
    return reply({ error: 'Gagal masuk admin.' }, 503)
  }
}

export async function PATCH(request: Request) {
  try {
    checkMomenOrigin(request)
    await requireMomenAdmin()
    const body = await readJson(request)
    const id = parseUuid(body.id)
    const hasHidden = typeof body.isHidden === 'boolean'
    const hasPick = typeof body.isPanitiaPick === 'boolean'
    if (!hasHidden && !hasPick) throw new MomenError(400, 'Tidak ada perubahan.')
    const nextHidden = hasHidden ? (body.isHidden as boolean) : null
    const nextPick = hasPick ? (body.isPanitiaPick as boolean) : null

    const sql = momenDb()
    const [updated] = await sql<{ id: string; is_hidden: boolean; is_panitia_pick: boolean }[]>`
      UPDATE momen.moments
      SET
        is_hidden = COALESCE(${nextHidden}, is_hidden),
        is_panitia_pick = COALESCE(${nextPick}, is_panitia_pick)
      WHERE id = ${id}
      RETURNING id, is_hidden, is_panitia_pick
    `
    if (!updated) throw new MomenError(404, 'Momen tidak ditemukan.')
    return reply({
      id: updated.id,
      isHidden: updated.is_hidden,
      isPanitiaPick: updated.is_panitia_pick,
    })
  } catch (error) {
    if (error instanceof MomenError) return reply({ error: error.message }, error.status)
    if (isMomenSchemaMissing(error)) {
      return reply({ error: 'Database momen belum siap. Jalankan migrasi 011-momen.sql.' }, 503)
    }
    console.error('Momen admin PATCH failed')
    return reply({ error: 'Gagal menyimpan perubahan.' }, 503)
  }
}

export async function DELETE(request: Request) {
  try {
    checkMomenOrigin(request)
    await requireMomenAdmin()
    const body = await readJson(request)
    const id = parseUuid(body.id)
    const sql = momenDb()
    const [removed] = await sql<{ primary_r2_key: string | null; secondary_r2_key: string | null }[]>`
      DELETE FROM momen.moments WHERE id = ${id}
      RETURNING primary_r2_key, secondary_r2_key
    `
    if (!removed) throw new MomenError(404, 'Momen tidak ditemukan.')
    if (removed.primary_r2_key || removed.secondary_r2_key) {
      await Promise.allSettled([
        removed.primary_r2_key ? r2Delete(removed.primary_r2_key) : Promise.resolve(),
        removed.secondary_r2_key ? r2Delete(removed.secondary_r2_key) : Promise.resolve(),
      ])
    }
    return reply({ ok: true })
  } catch (error) {
    if (error instanceof MomenError) return reply({ error: error.message }, error.status)
    console.error('Momen admin DELETE failed')
    return reply({ error: 'Gagal menghapus momen.' }, 503)
  }
}
