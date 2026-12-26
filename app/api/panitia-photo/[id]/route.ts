import { driveDownload } from '@/features/photo-portal/server/drive'
import { personId, PortalError } from '@/features/photo-portal/server/http'
import { getPublicPanitiaPhoto } from '@/features/photo-portal/server/public-panitia'
import { r2Get } from '@/features/photo-portal/server/r2'

const errorHeaders = {
  'Cache-Control': 'no-store',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'X-Content-Type-Options': 'nosniff',
}

const okHeaders = {
  'Cache-Control': 'public, max-age=300, stale-while-revalidate=3600',
  'Content-Type': 'image/png',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'X-Content-Type-Options': 'nosniff',
}

export async function GET(_request: Request, { params }: RouteContext<'/api/panitia-photo/[id]'>) {
  try {
    const id = personId((await params).id)
    const stored = await getPublicPanitiaPhoto(id)
    if (!stored || (!stored.r2_object_key && !stored.drive_file_id)) {
      return new Response(null, { status: 404, headers: errorHeaders })
    }
    const photo = stored.r2_object_key
      ? await r2Get(stored.r2_object_key)
      : await driveDownload(stored.drive_file_id!, { redirect: 'error' })
    if (!photo.ok || !photo.body) {
      await photo.body?.cancel()
      if (photo.status === 404 || photo.status === 410) return new Response(null, { status: 404, headers: errorHeaders })
      throw new Error(`Public panitia photo read failed (${photo.status})`)
    }
    if (photo.headers.get('content-type')?.split(';')[0] !== 'image/png') {
      await photo.body.cancel()
      throw new Error('Public panitia photo has an unexpected content type')
    }
    return new Response(photo.body, { headers: okHeaders })
  } catch (error) {
    if (!(error instanceof PortalError && error.status === 400)) {
      console.error('Public panitia photo could not be loaded')
      return new Response(null, { status: 503, headers: errorHeaders })
    }
  }
  return new Response(null, { status: 404, headers: errorHeaders })
}
