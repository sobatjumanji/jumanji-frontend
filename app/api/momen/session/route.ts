import { clearParticipantSession, getParticipantNis } from '@/features/momen/server/auth'
import { checkMomenOrigin, MomenError, reply } from '@/features/momen/server/http'
import { getParticipantSessionUser } from '@/features/momen/server/queries'

export async function GET() {
  try {
    const nis = await getParticipantNis()
    const user = nis ? await getParticipantSessionUser(nis) : null
    return reply({ user })
  } catch (error) {
    if (error instanceof MomenError) return reply({ error: error.message }, error.status)
    console.error('Momen session lookup failed')
    return reply({ user: null })
  }
}

export async function DELETE(request: Request) {
  try {
    checkMomenOrigin(request)
    await clearParticipantSession()
    return reply({ ok: true })
  } catch (error) {
    if (error instanceof MomenError) return reply({ error: error.message }, error.status)
    return reply({ error: 'Tidak dapat keluar.' }, 500)
  }
}
