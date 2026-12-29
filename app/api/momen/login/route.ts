import { limitMomenRate, setParticipantSession } from '@/features/momen/server/auth'
import { checkMomenOrigin, MomenError, parseNis, parseText, readJson, reply } from '@/features/momen/server/http'
import { upsertParticipant } from '@/features/momen/server/queries'
import { botBlockedMessage, isBlockedBot } from '@/lib/bot-id'

export async function POST(request: Request) {
  try {
    checkMomenOrigin(request)
    if (await isBlockedBot()) return reply({ error: botBlockedMessage }, 403)
    await limitMomenRate(request, 'login', 30, 600)

    const body = await readJson(request)
    const rawUsername = parseText(body.username, 24)
    const username = rawUsername.replace(/^@+/, '').trim()
    if (!username) throw new MomenError(400, 'Username wajib diisi.')
    const kelas = parseText(body.kelas, 24)
    const nis = parseNis(body.nis)

    const user = await upsertParticipant(nis, username, kelas)
    await setParticipantSession(nis)
    return reply({ user })
  } catch (error) {
    if (error instanceof MomenError) return reply({ error: error.message }, error.status)
    console.error('Momen login failed')
    return reply({ error: 'Gagal masuk. Coba lagi.' }, 503)
  }
}
