import { randomUUID } from 'node:crypto'
import { limitMomenRate, requireParticipantNis } from '@/features/momen/server/auth'
import { isMomenSchemaMissing, momenDb } from '@/features/momen/server/db'
import { checkMomenOrigin, MomenError, parseTemplate, parseText, readMultipart, reply } from '@/features/momen/server/http'
import { hasR2Config, processMomentImage, r2Delete, r2Put } from '@/features/momen/server/images'
import { momentPhotoUrls } from '@/features/momen/server/queries'
import { botBlockedMessage, isBlockedBot } from '@/lib/bot-id'
import type { PolaroidTemplateId, PublicMoment } from '@/features/momen/types'

export const maxDuration = 60

export async function POST(request: Request) {
  let primaryKey: string | null = null
  let secondaryKey: string | null = null
  const sql = momenDb()

  try {
    checkMomenOrigin(request)
    if (await isBlockedBot()) return reply({ error: botBlockedMessage }, 403)
    const nis = await requireParticipantNis()
    await limitMomenRate(request, 'upload', 10, 400)

    const [participant] = await sql<{ username: string; kelas: string; moment_id: string | null }[]>`
      SELECT p.username, p.kelas, m.id AS moment_id
      FROM momen.participants p
      LEFT JOIN momen.moments m ON m.nis = p.nis
      WHERE p.nis = ${nis}
      LIMIT 1
    `
    if (!participant) throw new MomenError(401, 'Sesi tidak ditemukan. Masuk lagi.')
    if (participant.moment_id) throw new MomenError(409, 'Kuota unggah 1/1 sudah terpakai.')

    const form = await readMultipart(request)
    const caption = parseText(form.get('caption'), 80, true)
    const template = parseTemplate(form.get('template'))
    const swapped = form.get('swapped') === 'true'

    const [primary, secondary] = await Promise.all([
      processMomentImage(form.get('primary'), 'primary'),
      processMomentImage(form.get('secondary'), 'secondary'),
    ])

    const momentId = randomUUID()
    const useR2 = hasR2Config()

    if (useR2) {
      primaryKey = `momen/${momentId}/primary.jpg`
      secondaryKey = `momen/${momentId}/secondary.jpg`
      await Promise.all([
        r2Put(primaryKey, primary.data, primary.mime),
        r2Put(secondaryKey, secondary.data, secondary.mime),
      ])
    }

    const [inserted] = await sql<{
      id: string
      username: string
      kelas: string
      caption: string
      template: PolaroidTemplateId
      swapped: boolean
      created_at: Date
    }[]>`
      INSERT INTO momen.moments (
        id, nis, username, kelas, caption, template, swapped,
        primary_r2_key, secondary_r2_key, primary_blob, secondary_blob
      ) VALUES (
        ${momentId}, ${nis}, ${participant.username}, ${participant.kelas},
        ${caption}, ${template}, ${swapped},
        ${primaryKey}, ${secondaryKey},
        ${useR2 ? null : primary.data}, ${useR2 ? null : secondary.data}
      )
      RETURNING id, username, kelas, caption, template, swapped, created_at
    `

    const moment: PublicMoment = {
      id: inserted.id,
      username: inserted.username,
      kelas: inserted.kelas,
      caption: inserted.caption,
      template: inserted.template,
      swapped: inserted.swapped,
      ...momentPhotoUrls(inserted.id),
      likeCount: 0,
      likedByMe: false,
      createdAt: inserted.created_at.toISOString(),
    }

    return reply({
      moment,
      user: {
        username: participant.username,
        kelas: participant.kelas,
        hasUploaded: true,
        uploadedMomentId: inserted.id,
      },
    }, 201)
  } catch (error) {
    if (primaryKey || secondaryKey) {
      await Promise.allSettled([
        primaryKey ? r2Delete(primaryKey) : Promise.resolve(),
        secondaryKey ? r2Delete(secondaryKey) : Promise.resolve(),
      ])
    }
    if (error instanceof MomenError) return reply({ error: error.message }, error.status)
    const code = (error as { code?: unknown } | null)?.code
    if (code === '23505') return reply({ error: 'Kuota unggah 1/1 sudah terpakai.' }, 409)
    if (isMomenSchemaMissing(error)) {
      return reply({ error: 'Database momen belum siap. Jalankan migrasi 011-momen.sql.' }, 503)
    }
    console.error('Momen upload failed', { code: typeof code === 'string' ? code : undefined })
    return reply({ error: 'Gagal mengunggah foto. Coba lagi.' }, 503)
  }
}
