import { getCampusPhotoWarmupUrls } from '@/features/photo-portal/server/public-soji'

export async function GET() {
  try {
    return Response.json(
      { urls: await getCampusPhotoWarmupUrls() },
      { headers: { 'Cache-Control': 'public, max-age=60, stale-while-revalidate=300' } },
    )
  } catch {
    if (process.env.DATABASE_URL) console.error('Campus photo warmup list could not be loaded')
    return Response.json({ urls: [] }, { status: 503, headers: { 'Cache-Control': 'no-store' } })
  }
}
