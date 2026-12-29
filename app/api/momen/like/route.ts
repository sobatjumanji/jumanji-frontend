import { limitMomenRate, requireParticipantNis } from '@/features/momen/server/auth'
import { checkMomenOrigin, MomenError, parseUuid, readJson, reply } from '@/features/momen/server/http'
import { toggleMomentLike } from '@/features/momen/server/queries'
import { botBlockedMessage, isBlockedBot } from '@/lib/bot-id'

export async function POST(request: Request) {
  try {
    checkMomenOrigin(request)
    if (await isBlockedBot()) return reply({ error: botBlockedMessage }, 403)
    const nis = await requireParticipantNis()
    await limitMomenRate(request, 'like', 120, 4000)

    const body = await readJson(request)
    const momentId = parseUuid(body.momentId)
    const result = await toggleMomentLike(momentId, nis)
    return reply({ momentId, ...result })
  } catch (error) {
    if (error instanceof MomenError) return reply({ error: error.message }, error.status)
    console.error('Momen like failed')
    return reply({ error: 'Gagal memperbarui like.' }, 503)
  }
}
