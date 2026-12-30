'use client'

type CompressOptions = {
  maxWidth: number
  maxHeight: number
  maxBytes: number
}

const QUALITIES = [0.82, 0.72, 0.62, 0.5, 0.4]

async function decodeImage(blob: Blob): Promise<{ source: CanvasImageSource; width: number; height: number; cleanup: () => void }> {
  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(blob)
      return {
        source: bitmap,
        width: bitmap.width,
        height: bitmap.height,
        cleanup: () => bitmap.close(),
      }
    } catch {
      // Fallback to HTMLImageElement below (e.g. older Safari).
    }
  }

  const url = URL.createObjectURL(blob)
  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const el = new Image()
    el.onload = () => resolve(el)
    el.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Gagal membaca gambar.'))
    }
    el.src = url
  })

  return {
    source: img,
    width: img.naturalWidth,
    height: img.naturalHeight,
    cleanup: () => URL.revokeObjectURL(url),
  }
}

function encodeCanvasJpeg(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (result) => (result ? resolve(result) : reject(new Error('Gagal mengompres gambar.'))),
      'image/jpeg',
      quality,
    )
  })
}

export async function compressImageForUpload(blob: Blob, options: CompressOptions): Promise<Blob> {
  const decoded = await decodeImage(blob)
  try {
    const baseScale = Math.min(1, options.maxWidth / decoded.width, options.maxHeight / decoded.height)
    let width = Math.max(1, Math.round(decoded.width * baseScale))
    let height = Math.max(1, Math.round(decoded.height * baseScale))
    let lastBlob: Blob = blob

    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')
    if (!ctx) throw new Error('Canvas tidak tersedia.')

    for (let step = 0; step < 4; step++) {
      canvas.width = width
      canvas.height = height
      ctx.clearRect(0, 0, width, height)
      ctx.drawImage(decoded.source, 0, 0, width, height)

      for (const quality of QUALITIES) {
        const candidate = await encodeCanvasJpeg(canvas, quality)
        lastBlob = candidate
        if (candidate.size <= options.maxBytes) return candidate
      }

      width = Math.max(1, Math.round(width * 0.8))
      height = Math.max(1, Math.round(height * 0.8))
    }

    return lastBlob
  } finally {
    decoded.cleanup()
  }
}
