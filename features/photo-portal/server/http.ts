export class PortalError extends Error {
  constructor(public status: number, message: string) {
    super(message)
  }
}

export function requiredEnv(name: string) {
  const value = process.env[name]
  if (!value) throw new Error(`${name} is not configured`)
  return value
}

export function reply(body: object, status = 200) {
  return Response.json(body, {
    status,
    headers: { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow' },
  })
}

export function text(value: unknown, max = 120, optional = false) {
  if ((value === undefined || value === null) && optional) return ''
  if (typeof value !== 'string') throw new PortalError(400, 'Data tidak valid.')
  const result = value.trim()
  if (result.length > max || (!result && !optional) || /[\x00-\x1f\x7f]/.test(result)) {
    throw new PortalError(400, `Isi kolom dengan benar (maks. ${max} karakter).`)
  }
  return result
}

export function personId(value: unknown) {
  if (typeof value !== 'string' || !/^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i.test(value)) {
    throw new PortalError(400, 'Pilihan nama tidak valid.')
  }
  return value
}

export function checkOrigin(request: Request) {
  const origin = request.headers.get('origin')
  const configured = process.env.PHOTO_PORTAL_ORIGIN
  const expected = configured || new URL(request.url).origin
  if (origin !== expected || request.headers.get('sec-fetch-site') === 'cross-site') {
    throw new PortalError(403, 'Permintaan harus berasal dari portal ini.')
  }
}

export async function input(request: Request) {
  const limit = 4096
  if (!request.headers.get('content-type')?.startsWith('application/json')) {
    throw new PortalError(415, 'Format permintaan tidak didukung.')
  }
  try {
    const reader = request.body?.getReader()
    if (!reader) throw new Error()
    const buffers: Uint8Array[] = []
    let total = 0
    while (true) {
      const chunk = await reader.read()
      if (chunk.done) break
      total += chunk.value.length
      if (total > limit) {
        await reader.cancel()
        throw new Error()
      }
      buffers.push(chunk.value)
    }
    const parsed: unknown = JSON.parse(Buffer.concat(buffers).toString('utf8'))
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error()
    return parsed as Record<string, unknown>
  } catch {
    throw new PortalError(400, 'Data permintaan tidak valid.')
  }
}
