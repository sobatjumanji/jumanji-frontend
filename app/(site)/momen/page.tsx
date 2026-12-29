import type { Metadata } from 'next'
import { connection } from 'next/server'
import { Suspense } from 'react'
import { MomenWall } from '@/features/momen/components/momen-wall'
import { getParticipantNis } from '@/features/momen/server/auth'
import { getParticipantSessionUser, getPublicMoments } from '@/features/momen/server/queries'
import { site } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Momen',
  description: `Dinding momen ${site.name} ${site.edition}.`,
}

async function LiveMomenWall() {
  await connection()
  try {
    const nis = await getParticipantNis()
    const [moments, user] = await Promise.all([
      getPublicMoments(nis),
      nis ? getParticipantSessionUser(nis) : Promise.resolve(null),
    ])
    return <MomenWall initialMoments={moments} initialUser={user} />
  } catch {
    console.error('Momen wall could not be loaded')
    return <MomenWall initialMoments={[]} initialUser={null} />
  }
}

export default function MomenPage() {
  return (
    <Suspense fallback={<MomenWall initialMoments={[]} initialUser={null} />}>
      <LiveMomenWall />
    </Suspense>
  )
}
