import { useEffect, useRef, useState } from 'react'

const jpegLimit = 500 * 1024
const pngLimit = 3 * 1024 * 1024
const pngSignature = [137, 80, 78, 71, 13, 10, 26, 10]

export type Crop = { zoom: number; x: number; y: number }
export const initialCrop: Crop = { zoom: 1, x: 0, y: 0 }

type Source = { blob: Blob; image: HTMLImageElement; square: boolean }
type Output = { blob: Blob; width: number; height: number }

export function getCropRect(image: HTMLImageElement, crop: Crop) {
  const { naturalWidth: width, naturalHeight: height } = image
  const size = Math.min(width, height) / crop.zoom
  return { size, x: ((width - size) * (1 - crop.x)) / 2, y: ((height - size) * (1 - crop.y)) / 2 }
}

export function getCropImageStyle(image: HTMLImageElement, crop: Crop) {
  const rect = getCropRect(image, crop)
  return {
    width: `${(image.naturalWidth / rect.size) * 100}%`,
    height: `${(image.naturalHeight / rect.size) * 100}%`,
    left: `${(-rect.x / rect.size) * 100}%`,
    top: `${(-rect.y / rect.size) * 100}%`,
  }
}

function checkPng(image: HTMLImageElement) {
  const { naturalWidth: width, naturalHeight: height } = image
  if (width * height > 12_000_000) {
    throw new Error('Dimensi PNG terlalu besar. Perkecil ukuran gambar, lalu pilih ulang.')
  }

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d', { willReadFrequently: true })
  if (!ctx) return

  let transparent = false
  let visible = false
  try {
    ctx.drawImage(image, 0, 0)
    for (let y = 0; y < height && !(transparent && visible); y += 128) {
      const { data } = ctx.getImageData(0, y, width, Math.min(128, height - y))
      for (let i = 3; i < data.length && !(transparent && visible); i += 4) {
        transparent ||= data[i] === 0
        visible ||= data[i] >= 128
      }
    }
  } catch {
    return // Let the server validate when this browser cannot read the pixels.
  } finally {
    canvas.width = canvas.height = 0
  }
  if (!(transparent && visible)) {
    throw new Error('PNG harus menampilkan potret dengan latar belakang transparan. Hapus latar, lalu pilih ulang.')
  }
}

async function readPhoto(file: File, square: boolean): Promise<Source> {
  if (!square) {
    if (file.size > pngLimit) throw new Error('Ukuran PNG melebihi 3 MiB. Kecilkan lalu coba lagi.')
    const signature = new Uint8Array(await file.slice(0, 8).arrayBuffer())
    if (!pngSignature.every((byte, i) => signature[i] === byte)) {
      throw new Error('Pilih berkas PNG yang latarnya sudah dihapus, bukan JPG atau tangkapan layar.')
    }
  } else if (
    !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) &&
    !(!file.type && /\.(jpe?g|png|webp)$/i.test(file.name))
  ) {
    throw new Error('Pilih foto JPG, PNG, atau WebP untuk Soji.')
  }

  const url = URL.createObjectURL(file)
  const image = new Image()
  try {
    image.src = url
    await image.decode()
    if (!image.naturalWidth || !image.naturalHeight) throw new Error()
  } catch {
    throw new Error('Foto tidak dapat dibuka. Coba pilih berkas foto yang lain.')
  } finally {
    URL.revokeObjectURL(url)
  }
  if (!square) checkPng(image)
  return { blob: !square && file.type !== 'image/png' ? file.slice(0, file.size, 'image/png') : file, image, square }
}

async function prepareSquare(image: HTMLImageElement, crop: Crop): Promise<Output> {
  const rect = getCropRect(image, crop)
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d', { alpha: false })
  if (!ctx) throw new Error()

  let side = Math.min(800, Math.max(1, Math.round(rect.size)))
  while (side > 0) {
    canvas.width = canvas.height = side
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, side, side)
    ctx.imageSmoothingQuality = 'high'
    ctx.drawImage(image, rect.x, rect.y, rect.size, rect.size, 0, 0, side, side)

    for (const quality of [0.94, 0.88, 0.8, 0.7]) {
      const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/jpeg', quality))
      if (blob?.type === 'image/jpeg' && blob.size <= jpegLimit) {
        return { blob, width: side, height: side }
      }
    }
    side = Math.floor(side * 0.8)
  }
  throw new Error()
}

function useObjectUrl(blob: Blob | null) {
  const [entry, setEntry] = useState<{ blob: Blob; url: string } | null>(null)
  useEffect(() => {
    if (!blob) return
    const url = URL.createObjectURL(blob)
    setEntry({ blob, url })
    return () => URL.revokeObjectURL(url)
  }, [blob])
  return entry?.blob === blob ? entry.url : null
}

export function usePhotoDraft(square: boolean) {
  const [source, setSource] = useState<Source | null>(null)
  const [crop, setCrop] = useState(initialCrop)
  const [reading, setReading] = useState(false)
  const [fileError, setFileError] = useState('')
  const [encoded, setEncoded] = useState<{ source: Source; crop: Crop; output: Output | null } | null>(null)
  const readVersion = useRef(0)

  const activeSource = source?.square === square ? source : null

  useEffect(() => {
    if (!activeSource || !square) return
    let cancelled = false
    const timer = window.setTimeout(() => {
      void prepareSquare(activeSource.image, crop).then(
        (output) => { if (!cancelled) setEncoded({ source: activeSource, crop, output }) },
        () => { if (!cancelled) setEncoded({ source: activeSource, crop, output: null }) },
      )
    }, 120)
    return () => {
      cancelled = true
      window.clearTimeout(timer)
    }
  }, [activeSource, crop, square])

  const currentEncoding = encoded?.source === activeSource && encoded?.crop === crop ? encoded : null
  const output = square
    ? currentEncoding?.output ?? null
    : activeSource && {
        blob: activeSource.blob,
        width: activeSource.image.naturalWidth,
        height: activeSource.image.naturalHeight,
      }
  const cropError = currentEncoding?.output === null ? 'JPEG belum berhasil dibuat. Coba pilih foto lain.' : ''
  const outputUrl = useObjectUrl(output?.blob ?? null)
  const sourceUrl = useObjectUrl(square ? activeSource?.blob ?? null : null)

  function clear() {
    readVersion.current += 1
    setSource(null)
    setCrop(initialCrop)
    setEncoded(null)
    setReading(false)
    setFileError('')
  }

  async function choose(file: File) {
    clear()
    const version = readVersion.current
    setReading(true)
    try {
      const next = await readPhoto(file, square)
      if (version === readVersion.current) setSource(next)
    } catch (error) {
      if (version === readVersion.current) {
        setFileError(error instanceof Error ? error.message : 'Berkas foto belum bisa dibaca.')
      }
    } finally {
      if (version === readVersion.current) setReading(false)
    }
  }

  return {
    choose, clear, crop, setCrop, source: activeSource, sourceUrl, output, outputUrl,
    pending: reading || (Boolean(activeSource) && !outputUrl && !cropError),
    error: fileError || cropError,
  }
}

export type PhotoDraft = ReturnType<typeof usePhotoDraft>
