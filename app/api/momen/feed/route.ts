import { getParticipantNis } from '@/features/momen/server/auth'
import { MomenError, reply } from '@/features/momen/server/http'
import { getParticipantSessionUser, getPublicMoments } from '@/features/momen/server/queries'

export async function GET() {
  try {
    const nis = await getParticipantNis()
    const [moments, user] = await Promise.all([
      getPublicMoments(nis),
      nis ? getParticipantSessionUser(nis) : Promise.resolve(null),
    ])
    return reply({ moments, user })
  } catch (error) {
    if (error instanceof MomenError) return reply({ error: error.message }, error.status)
    console.error('Momen feed failed')
    return reply({ moments: [], user: null }, 503)
  }
}
