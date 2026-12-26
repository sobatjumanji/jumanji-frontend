import { getCachedCampusDelegation } from '@/features/photo-portal/server/public-delegation'
import { getCampusPhotoWarmupUrls } from '@/features/photo-portal/server/public-soji'
import { photoScopeSlugs } from '@/features/photo-portal/server/scopes'

const validCampusScopes = new Set<string>(photoScopeSlugs.filter((scope) => scope !== 'panitia'))

export async function GET(request: Request) {
  const slug = new URL(request.url).searchParams.get('slug')
  try {
    if (slug !== null) {
      if (!validCampusScopes.has(slug)) {
        return Response.json({ urls: [] }, { status: 400, headers: { 'Cache-Control': 'no-store' } })
      }
      const { koji, soji } = await getCachedCampusDelegation(slug)
      const urls: string[] = []
      if (koji?.portrait) urls.push(koji.portrait)
      for (const member of soji.slice(0, 6)) {
        if (member.portrait) urls.push(member.portrait)
      }
      return Response.json({ urls }, { headers: { 'Cache-Control': 'no-store' } })
    }
    return Response.json(
      { urls: await getCampusPhotoWarmupUrls() },
      { headers: { 'Cache-Control': 'no-store' } },
    )
  } catch {
    if (process.env.DATABASE_URL) console.error('Campus photo warmup list could not be loaded')
    return Response.json({ urls: [] }, { status: 503, headers: { 'Cache-Control': 'no-store' } })
  }
}
