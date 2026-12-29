import { isAdminSession } from '@/features/momen/server/auth'
import { hasDatabase, isMomenSchemaMissing, momenDb } from '@/features/momen/server/db'
import { MomenError, parseUuid } from '@/features/momen/server/http'
import { r2Get } from '@/features/momen/server/images'

const errorHeaders = {
  'Cache-Control': 'no-store',
  'Cross-Origin-Resource-Policy': 'same-origin',
  'X-Content-Type-Options': 'nosniff',
}

export async function GET(request: Request, context: RouteContext<'/api/momen/photo/[id]/[side]'>) {
  try {
    if (!hasDatabase()) return new Response(null, { status: 404, headers: errorHeaders })
    const { id: rawId, side } = await context.params
    const id = parseUuid(rawId)
    if (side !== 'primary' && side !== 'secondary') {
      return new Response(null, { status: 404, headers: errorHeaders })
    }

    const adminRequested = new URL(request.url).searchParams.get('admin') === '1'
    const allowHidden = adminRequested && await isAdminSession()
    const sql = momenDb()

    const [row] = await sql<{
      is_hidden: boolean
      r2_key: string | null
      blob: Buffer | null
    }[]>`
      SELECT
        is_hidden,
        ${side === 'primary' ? sql`primary_r2_key` : sql`secondary_r2_key`} AS r2_key,
        ${side === 'primary' ? sql`primary_blob` : sql`secondary_blob`} AS blob
      FROM momen.moments
      WHERE id = ${id}
      LIMIT 1
    `

    if (!row || (row.is_hidden && !allowHidden)) {
      return new Response(null, { status: 404, headers: errorHeaders })
    }

    const headers = {
      'Content-Type': 'image/jpeg',
      'Cross-Origin-Resource-Policy': 'same-origin',
      'X-Content-Type-Options': 'nosniff',
      'Cache-Control': allowHidden
        ? 'private, no-store'
        : 'public, max-age=300, stale-while-revalidate=3600',
    }

    if (row.r2_key) {
      const photo = await r2Get(row.r2_key)
      if (!photo.ok || !photo.body) {
        await photo.body?.cancel()
        return new Response(null, { status: photo.status === 404 ? 404 : 503, headers: errorHeaders })
      }
      return new Response(photo.body, { headers })
    }

    if (row.blob) {
      return new Response(new Uint8Array(row.blob), { headers })
    }

    return new Response(null, { status: 404, headers: errorHeaders })
  } catch (error) {
    if (error instanceof MomenError && error.status === 400) {
      return new Response(null, { status: 404, headers: errorHeaders })
    }
    if (isMomenSchemaMissing(error)) {
      return new Response(null, { status: 404, headers: errorHeaders })
    }
    console.error('Momen photo load failed')
    return new Response(null, { status: 503, headers: errorHeaders })
  }
}
