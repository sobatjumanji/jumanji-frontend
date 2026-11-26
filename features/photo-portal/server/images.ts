import sharp from 'sharp'
import type { Role } from './db'
import { PortalError } from './http'

const SOJI_MAX = 500 * 1024
const PNG_MAX = 3 * 1024 * 1024
const FORM_MAX = PNG_MAX + 16 * 1024
const MAX_PIXELS = 12_000_000

export async function photoForm(request: Request) {
  const contentType = request.headers.get('content-type')
  if (!contentType?.startsWith('multipart/form-data;')) {
    throw new PortalError(415, 'Gunakan formulir unggah foto.')
  }
  const length = Number(request.headers.get('content-length'))
  if (length > FORM_MAX) throw new PortalError(413, 'Ukuran formulir melebihi batas.')
  const stream = request.body
  if (!stream) throw new PortalError(400, 'Data unggahan tidak ditemukan.')
  let total = 0
  let tooBig = false
  const limited = stream.pipeThrough(new TransformStream<Uint8Array, Uint8Array>({
    transform(chunk, controller) {
      total += chunk.byteLength
      if (total > FORM_MAX) {
        tooBig = true
        controller.error(new Error('form too large'))
      } else {
        controller.enqueue(chunk)
      }
    },
  }))
  try {
    return await new Response(limited, { headers: { 'Content-Type': contentType } }).formData()
  } catch {
    if (tooBig) throw new PortalError(413, 'Ukuran formulir melebihi batas.')
    throw new PortalError(400, 'Data unggahan tidak bisa dibaca.')
  }
}

export async function checkedPhoto(file: FormDataEntryValue | null, role: Role) {
  const square = role === 'soji'
  const mime = square ? 'image/jpeg' : 'image/png'
  if (!(file instanceof File) || !file.size || file.type !== mime) {
    throw new PortalError(400, square ? 'Siapkan foto Soji dengan alat potong di halaman ini.' : 'Unggah potret dalam format PNG.')
  }
  if (file.size > (square ? SOJI_MAX : PNG_MAX)) {
    throw new PortalError(413, square ? 'Foto Soji maksimal 500 KB.' : 'Foto PNG maksimal 3 MB.')
  }
  const data = Buffer.from(await file.arrayBuffer())
  try {
    const image = sharp(data, { limitInputPixels: MAX_PIXELS, failOn: 'warning' })
    const meta = await image.metadata()
    if (meta.format !== (square ? 'jpeg' : 'png') || (meta.pages ?? 1) !== 1) throw new Error()
    if (square) {
      if (!meta.width || meta.width !== meta.height || meta.width > 800) {
        throw new PortalError(400, 'Foto Soji harus berbentuk persegi (1:1), maksimal 800 × 800 piksel.')
      }
      await image.raw().toBuffer()
    } else {
      if (!meta.hasAlpha) throw new PortalError(400, 'PNG harus memiliki latar belakang transparan.')
      const { channels } = await image.stats()
      const alpha = channels.at(-1)
      if (!alpha || alpha.min !== 0 || alpha.max < 128) {
        throw new PortalError(400, 'PNG harus menampilkan potret dengan latar belakang transparan.')
      }
    }
  } catch (error) {
    if (error instanceof PortalError) throw error
    throw new PortalError(400, 'Gambar rusak, terlalu besar dimensinya, atau formatnya tidak sesuai.')
  }
  return { data, mime }
}
