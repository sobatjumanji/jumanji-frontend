import sharp from 'sharp'
import { r2Delete, r2Get, r2Put } from '@/features/photo-portal/server/r2'
import { MomenError } from './http'

const MAX_BYTES = 1.5 * 1024 * 1024
const MAX_PIXELS = 12_000_000
const ALLOWED_MIME = new Set(['image/jpeg', 'image/webp', 'image/png'])

export function hasR2Config() {
  return Boolean(
    process.env.R2_ACCOUNT_ID?.trim()
    && process.env.R2_BUCKET_NAME?.trim()
    && process.env.R2_ACCESS_KEY_ID?.trim()
    && process.env.R2_SECRET_ACCESS_KEY?.trim(),
  )
}

export async function processMomentImage(file: FormDataEntryValue | null, role: 'primary' | 'secondary') {
  if (!(file instanceof File) || !file.size || !ALLOWED_MIME.has(file.type)) {
    throw new MomenError(400, 'Format foto tidak valid.')
  }
  if (file.size > MAX_BYTES) {
    throw new MomenError(413, 'Ukuran foto terlalu besar.')
  }
  const input = Buffer.from(await file.arrayBuffer())
  const maxWidth = role === 'primary' ? 1080 : 540
  const maxHeight = role === 'primary' ? 1440 : 720
  try {
    const data = await sharp(input, { limitInputPixels: MAX_PIXELS, failOn: 'warning' })
      .rotate()
      .resize({ width: maxWidth, height: maxHeight, fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: role === 'primary' ? 84 : 78, mozjpeg: true })
      .toBuffer()
    return { data, mime: 'image/jpeg' as const }
  } catch {
    throw new MomenError(400, 'Foto tidak dapat diproses.')
  }
}

export { r2Put, r2Get, r2Delete }
