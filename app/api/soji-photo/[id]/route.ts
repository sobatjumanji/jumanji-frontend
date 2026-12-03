import { personId, PortalError } from '@/features/photo-portal/server/http'
import { getPublicSojiPhoto } from '@/features/photo-portal/server/public-soji'
import { driveDownload } from '@/features/photo-portal/server/drive'
import { r2Get } from '@/features/photo-portal/server/r2'

const headers = {
  'Cache-Control': 'public, max-age=300, s-maxage=300, must-revalidate',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'X-Content-Type-Options': 'nosniff',
}

const noStoreHeaders = { ...headers, 'Cache-Control': 'no-store' }

export async function GET(_request: Request, { params }: RouteContext<'/api/soji-photo/[id]'>) {
  try {
    const id = personId((await params).id)
    const stored = await getPublicSojiPhoto(id)
    if (!stored || (!stored.r2_object_key && !stored.drive_file_id)) {
      return new Response(null, { status: 404, headers: noStoreHeaders })
    }
    const photo = stored.r2_object_key
      ? await r2Get(stored.r2_object_key)
      : await driveDownload(stored.drive_file_id!)
    if (!photo.ok || !photo.body) {
      await photo.body?.cancel()
      if (photo.status === 404) return new Response(null, { status: 404, headers: noStoreHeaders })
      throw new Error(`Public photo read failed (${photo.status})`)
    }
    if (photo.headers.get('content-type')?.split(';')[0] !== 'image/jpeg') {
      await photo.body.cancel()
      throw new Error('Public Soji photo has an unexpected content type')
    }
    return new Response(photo.body, { headers: { ...headers, 'Content-Type': 'image/jpeg' } })
  } catch (error) {
    if (!(error instanceof PortalError && error.status === 400)) {
      console.error('Public Soji photo could not be loaded')
      return new Response(null, { status: 503, headers: noStoreHeaders })
    }
  }
  return new Response(null, { status: 404, headers: noStoreHeaders })
}
