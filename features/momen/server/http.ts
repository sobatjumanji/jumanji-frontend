import { isPolaroidTemplate, isValidNis, type PolaroidTemplateId } from '../types'

export class MomenError extends Error {
  constructor(readonly status: number, message: string) {
    super(message)
  }
}

export function reply(body: object, status = 200) {
  return Response.json(body, {
    status,
    headers: {
      'Cache-Control': 'private, no-store',
      'X-Robots-Tag': 'noindex, nofollow',
    },
  })
}

export function checkMomenOrigin(request: Request) {
  const origin = request.headers.get('origin')
  const configured = process.env.MOMEN_ORIGIN?.trim()
  const expected = configured || new URL(request.url).origin
  if (origin !== expected || request.headers.get('sec-fetch-site') === 'cross-site') {
    throw new MomenError(403, 'Permintaan tidak valid.')
  }
}

export async function readJson(request: Request): Promise<Record<string, unknown>> {
  const limit = 8192
  if (!request.headers.get('content-type')?.startsWith('application/json')) {
    throw new MomenError(415, 'Format permintaan tidak didukung.')
  }
  try {
    const reader = request.body?.getReader()
    if (!reader) throw new Error('missing body')
    const chunks: Uint8Array[] = []
    let total = 0
    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      total += value.byteLength
      if (total > limit) {
        await reader.cancel()
        throw new Error('too large')
      }
      chunks.push(value)
    }
    const parsed: unknown = JSON.parse(Buffer.concat(chunks).toString('utf8'))
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('bad json')
    return parsed as Record<string, unknown>
  } catch {
    throw new MomenError(400, 'Data tidak valid.')
  }
}

export async function readMultipart(request: Request): Promise<FormData> {
  const maxBytes = 5 * 1024 * 1024
  const contentType = request.headers.get('content-type')
  if (!contentType?.startsWith('multipart/form-data;')) {
    throw new MomenError(415, 'Format unggahan tidak didukung.')
  }
  const length = Number(request.headers.get('content-length'))
  if (Number.isFinite(length) && length > maxBytes) {
    throw new MomenError(413, 'Ukuran unggahan maksimal 5 MB.')
  }
  const stream = request.body
  if (!stream) throw new MomenError(400, 'Data unggahan kosong.')
  let total = 0
  let tooBig = false
  const limited = stream.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, controller) {
      total += chunk.byteLength
      if (total > maxBytes) {
        tooBig = true
        controller.error(new Error('too big'))
      } else {
        controller.enqueue(chunk)
      }
    },
  }))
  try {
    return await new Response(limited, { headers: { 'Content-Type': contentType } }).formData()
  } catch {
    if (tooBig) throw new MomenError(413, 'Ukuran unggahan maksimal 5 MB.')
    throw new MomenError(400, 'Data unggahan tidak dapat dibaca.')
  }
}

export function parseText(value: unknown, max: number, optional = false) {
  if ((value === undefined || value === null) && optional) return ''
  if (typeof value !== 'string') throw new MomenError(400, 'Data tidak valid.')
  const trimmed = value.trim()
  if (trimmed.length > max || (!trimmed && !optional) || /[\x00-\x1f\x7f]/.test(trimmed)) {
    throw new MomenError(400, `Isi kolom dengan benar (maks. ${max} karakter).`)
  }
  return trimmed
}

export function parseNis(value: unknown) {
  if (typeof value !== 'string') throw new MomenError(400, 'Format NIS harus 24XXXX.')
  const trimmed = value.trim()
  if (!isValidNis(trimmed)) throw new MomenError(400, 'Format NIS harus 6 digit (24XXXX).')
  return trimmed
}

export function parseUuid(value: unknown) {
  if (typeof value !== 'string' || !/^[\da-f]{8}-[\da-f]{4}-[\da-f]{4}-[\da-f]{4}-[\da-f]{12}$/i.test(value)) {
    throw new MomenError(400, 'ID momen tidak valid.')
  }
  return value
}

export function parseTemplate(value: unknown): PolaroidTemplateId {
  if (!isPolaroidTemplate(value)) return 'classic'
  return value
}
