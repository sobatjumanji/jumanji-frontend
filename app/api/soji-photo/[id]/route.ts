import { personId, PortalError } from '@/features/photo-portal/server/http'
import { getPublicSojiObjectKey } from '@/features/photo-portal/server/public-soji'
import { r2Get } from '@/features/photo-portal/server/r2'

const headers = {
  'Cache-Control': 'no-store',
  'X-Content-Type-Options': 'nosniff',
}

export async function GET(_request: Request, { params }: RouteContext<'/api/soji-photo/[id]'>) {
  try {
    const id = personId((await params).id)
    const key = await getPublicSojiObjectKey(id)
    if (key) {
      const photo = await r2Get(key)
      if (photo.ok && photo.body && photo.headers.get('content-type')?.split(';')[0] === 'image/jpeg') {
        return new Response(photo.body, { headers: { ...headers, 'Content-Type': 'image/jpeg' } })
      }
      await photo.body?.cancel()
      if (photo.status !== 404) throw new Error(`Public photo read failed (${photo.status})`)
    }
  } catch (error) {
    if (!(error instanceof PortalError && error.status === 400)) {
      console.error('Public Soji photo could not be loaded')
      return new Response(null, { status: 503, headers })
    }
  }
  return new Response(null, { status: 404, headers })
}
