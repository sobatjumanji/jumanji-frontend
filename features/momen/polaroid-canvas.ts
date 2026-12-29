'use client'

import { formatWibTime, type PolaroidTemplateId } from './types'

const WIDTH = 1080
const HEIGHT = 1350
const INK = '#1a0f38'
const PAPER = '#fbf8ff'
const VIOLET = '#6b3bf0'
const MAGENTA = '#ff3ea5'
const CYAN = '#4fd6ea'
const MINT = '#9df0d4'
const PEARL = '#d3c2ff'
const MUTED = '#67578f'

function loadImage(blob: Blob): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob)
    const img = new Image()
    img.onload = () => {
      URL.revokeObjectURL(url)
      resolve(img)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Gagal membaca gambar.'))
    }
    img.src = url
  })
}

function roundedRectPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  const radius = Math.min(r, w / 2, h / 2)
  ctx.beginPath()
  ctx.moveTo(x + radius, y)
  ctx.arcTo(x + w, y, x + w, y + h, radius)
  ctx.arcTo(x + w, y + h, x, y + h, radius)
  ctx.arcTo(x, y + h, x, y, radius)
  ctx.arcTo(x, y, x + w, y, radius)
  ctx.closePath()
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  w: number,
  h: number,
  radius: number,
) {
  ctx.save()
  roundedRectPath(ctx, x, y, w, h, radius)
  ctx.clip()

  const srcRatio = img.naturalWidth / img.naturalHeight
  const dstRatio = w / h
  let sx = 0
  let sy = 0
  let sw = img.naturalWidth
  let sh = img.naturalHeight

  if (srcRatio > dstRatio) {
    sw = sh * dstRatio
    sx = (img.naturalWidth - sw) / 2
  } else {
    sh = sw / dstRatio
    sy = (img.naturalHeight - sh) / 2
  }

  ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h)
  ctx.restore()
}

function wrapText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number, maxLines: number) {
  const words = text.trim().split(/\s+/).filter(Boolean)
  if (!words.length) return []
  const lines: string[] = []
  let line = ''

  for (const word of words) {
    const candidate = line ? `${line} ${word}` : word
    if (ctx.measureText(candidate).width <= maxWidth) {
      line = candidate
    } else {
      if (line) lines.push(line)
      line = word
      if (lines.length === maxLines) break
    }
  }
  if (line && lines.length < maxLines) lines.push(line)
  if (lines.length === maxLines && words.join(' ').length > lines.join(' ').length) {
    const last = lines[maxLines - 1]
    let trimmed = last
    while (trimmed.length > 0 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
      trimmed = trimmed.slice(0, -1)
    }
    lines[maxLines - 1] = `${trimmed.trimEnd()}…`
  }
  return lines
}

function drawSparkle(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number, fill: string) {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.fillStyle = fill
  ctx.beginPath()
  ctx.moveTo(0, -size)
  ctx.quadraticCurveTo(size * 0.16, -size * 0.16, size, 0)
  ctx.quadraticCurveTo(size * 0.16, size * 0.16, 0, size)
  ctx.quadraticCurveTo(-size * 0.16, size * 0.16, -size, 0)
  ctx.quadraticCurveTo(-size * 0.16, -size * 0.16, 0, -size)
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

function drawNovaBurst(ctx: CanvasRenderingContext2D, cx: number, cy: number, r: number) {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate(0.18)
  ctx.beginPath()
  const spikes = 8
  for (let i = 0; i < spikes * 2; i++) {
    const rad = i % 2 === 0 ? r : r * 0.44
    const angle = (Math.PI * i) / spikes - Math.PI / 2
    const px = Math.cos(angle) * rad
    const py = Math.sin(angle) * rad
    if (i === 0) ctx.moveTo(px, py)
    else ctx.lineTo(px, py)
  }
  ctx.closePath()
  ctx.fillStyle = MAGENTA
  ctx.fill()
  ctx.lineWidth = 8
  ctx.lineJoin = 'round'
  ctx.strokeStyle = INK
  ctx.stroke()
  drawSparkle(ctx, 0, 0, r * 0.36, '#ffffff')
  ctx.restore()
}

function drawTape(ctx: CanvasRenderingContext2D, cx: number, cy: number, w: number, h: number, angle: number, color: string) {
  ctx.save()
  ctx.translate(cx, cy)
  ctx.rotate(angle)
  ctx.fillStyle = color
  ctx.strokeStyle = 'rgba(26, 15, 56, 0.22)'
  ctx.lineWidth = 3
  ctx.fillRect(-w / 2, -h / 2, w, h)
  ctx.strokeRect(-w / 2, -h / 2, w, h)
  ctx.restore()
}

function getFontFamily(kind: 'display' | 'body') {
  const styles = getComputedStyle(document.documentElement)
  const raw = styles.getPropertyValue(kind === 'display' ? '--font-display' : '--font-body').trim()
  return raw ? `${raw}, system-ui, sans-serif` : 'system-ui, sans-serif'
}

export async function renderPolaroidPng(options: {
  primaryBlob: Blob
  secondaryBlob: Blob
  swapped: boolean
  template: PolaroidTemplateId
  username: string
  kelas: string
  caption: string
  createdAt: string
}): Promise<Blob> {
  if (document.fonts?.ready) {
    await document.fonts.ready
  }

  const [primaryImg, secondaryImg] = await Promise.all([
    loadImage(options.primaryBlob),
    loadImage(options.secondaryBlob),
  ])

  const canvas = document.createElement('canvas')
  canvas.width = WIDTH
  canvas.height = HEIGHT
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('Canvas tidak tersedia.')

  const displayFont = getFontFamily('display')
  const bodyFont = getFontFamily('body')
  const mainImg = options.swapped ? secondaryImg : primaryImg
  const pipImg = options.swapped ? primaryImg : secondaryImg
  const timeText = formatWibTime(options.createdAt)
  const handle = options.username.startsWith('@') ? options.username : `@${options.username}`
  const template = options.template

  // Backdrop canvas
  if (template === 'minimal') {
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, WIDTH, HEIGHT)
  } else if (template === 'night') {
    const grad = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT)
    grad.addColorStop(0, '#1a0f38')
    grad.addColorStop(0.55, '#2d1470')
    grad.addColorStop(1, '#3a10a8')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, WIDTH, HEIGHT)

    const pinkGlow = ctx.createRadialGradient(220, 180, 10, 220, 180, 500)
    pinkGlow.addColorStop(0, 'rgba(255, 62, 165, 0.36)')
    pinkGlow.addColorStop(1, 'rgba(255, 62, 165, 0)')
    ctx.fillStyle = pinkGlow
    ctx.fillRect(0, 0, WIDTH, HEIGHT)

    const cyanGlow = ctx.createRadialGradient(900, 1180, 10, 900, 1180, 520)
    cyanGlow.addColorStop(0, 'rgba(79, 214, 234, 0.30)')
    cyanGlow.addColorStop(1, 'rgba(79, 214, 234, 0)')
    ctx.fillStyle = cyanGlow
    ctx.fillRect(0, 0, WIDTH, HEIGHT)

    drawSparkle(ctx, 110, 76, 20, MINT)
    drawSparkle(ctx, 978, 92, 16, '#ff8ed0')
    drawSparkle(ctx, 956, 1260, 22, CYAN)
  } else {
    ctx.fillStyle = template === 'sticker' ? '#e7dbff' : PAPER
    ctx.fillRect(0, 0, WIDTH, HEIGHT)
    if (template === 'sticker') {
      const grad = ctx.createLinearGradient(0, 0, WIDTH, HEIGHT)
      grad.addColorStop(0, '#ffffff')
      grad.addColorStop(0.5, '#e7dbff')
      grad.addColorStop(1, '#d3c2ff')
      ctx.fillStyle = grad
      ctx.fillRect(0, 0, WIDTH, HEIGHT)
      drawSparkle(ctx, 98, 96, 22, MAGENTA)
      drawSparkle(ctx, 1002, 1210, 24, VIOLET)
    }
  }

  // Outer card chrome
  if (template !== 'minimal') {
    ctx.save()
    ctx.lineWidth = 10
    ctx.strokeStyle = INK
    ctx.strokeRect(5, 5, WIDTH - 10, HEIGHT - 10)
    ctx.restore()
  }

  // Photo box coordinates
  let photoX = 64
  let photoY = 74
  let photoW = WIDTH - 128
  let photoH = 928

  if (template === 'night') {
    photoY = 112
    photoH = 884
    ctx.font = `800 28px ${bodyFont}`
    ctx.fillStyle = MINT
    ctx.textBaseline = 'middle'
    ctx.fillText('NIGHT NOVA', 66, 64)
    ctx.fillStyle = '#ff8ed0'
    ctx.textAlign = 'right'
    ctx.fillText('13.01.27', WIDTH - 66, 64)
    ctx.textAlign = 'left'
  } else if (template === 'passport') {
    photoY = 118
    photoH = 860
    roundedRectPath(ctx, 64, 42, 260, 48, 24)
    ctx.fillStyle = CYAN
    ctx.fill()
    ctx.lineWidth = 5
    ctx.strokeStyle = INK
    ctx.stroke()
    ctx.font = `800 22px ${bodyFont}`
    ctx.fillStyle = INK
    ctx.textBaseline = 'middle'
    ctx.textAlign = 'center'
    ctx.fillText('PASPOR BINTANG', 194, 67)
    ctx.textAlign = 'right'
    ctx.font = `800 26px ${displayFont}`
    ctx.fillText('#2027', WIDTH - 66, 67)
    ctx.textAlign = 'left'
  } else if (template === 'minimal') {
    photoX = 56
    photoY = 56
    photoW = WIDTH - 112
    photoH = 1000
  }

  // Draw primary photo + border
  drawImageCover(ctx, mainImg, photoX, photoY, photoW, photoH, template === 'minimal' ? 14 : 32)
  if (template !== 'minimal') {
    ctx.save()
    roundedRectPath(ctx, photoX, photoY, photoW, photoH, 32)
    ctx.lineWidth = 8
    ctx.strokeStyle = INK
    ctx.stroke()
    ctx.restore()
  }

  // Draw PiP secondary photo
  const pipW = Math.round(photoW * 0.31)
  const pipH = Math.round((pipW * 4) / 3)
  const pipX = photoX + 30
  const pipY = photoY + 30

  ctx.save()
  if (template === 'minimal') {
    ctx.shadowColor = 'rgba(26, 15, 56, 0.25)'
    ctx.shadowBlur = 24
    ctx.shadowOffsetY = 8
  } else {
    ctx.fillStyle = INK
    roundedRectPath(ctx, pipX + 8, pipY + 10, pipW, pipH, 24)
    ctx.fill()
  }
  drawImageCover(ctx, pipImg, pipX, pipY, pipW, pipH, 24)
  ctx.shadowColor = 'transparent'
  roundedRectPath(ctx, pipX, pipY, pipW, pipH, 24)
  ctx.lineWidth = template === 'minimal' ? 6 : 8
  ctx.strokeStyle = template === 'minimal' ? '#ffffff' : INK
  ctx.stroke()
  ctx.restore()

  // Decorations
  if (template === 'classic') {
    drawTape(ctx, WIDTH / 2, 42, 230, 56, -0.05, 'rgba(211, 194, 255, 0.86)')
  } else if (template === 'sticker') {
    drawTape(ctx, 210, 44, 200, 52, 0.06, 'rgba(157, 240, 212, 0.88)')
    drawNovaBurst(ctx, WIDTH - 104, 108, 68)
  }

  // Footer
  const footerTop = photoY + photoH + 34
  if (template === 'night') {
    roundedRectPath(ctx, 64, footerTop, WIDTH - 128, 260, 28)
    ctx.fillStyle = 'rgba(255, 255, 255, 0.96)'
    ctx.fill()
    ctx.lineWidth = 7
    ctx.strokeStyle = INK
    ctx.stroke()

    ctx.textBaseline = 'top'
    ctx.fillStyle = INK
    ctx.font = `800 38px ${displayFont}`
    ctx.fillText(`${handle} · ${options.kelas}`, 102, footerTop + 34)

    ctx.fillStyle = VIOLET
    ctx.font = `700 28px ${bodyFont}`
    ctx.textAlign = 'right'
    ctx.fillText(timeText, WIDTH - 102, footerTop + 40)
    ctx.textAlign = 'left'

    const captionLines = options.caption ? wrapText(ctx, options.caption, WIDTH - 204, 2) : []
    ctx.fillStyle = '#3a2a66'
    ctx.font = `600 32px ${bodyFont}`
    captionLines.forEach((line, i) => ctx.fillText(line, 102, footerTop + 98 + i * 42))

    ctx.fillStyle = MUTED
    ctx.font = `800 24px ${bodyFont}`
    ctx.fillText('JUMANJI 2027 · SUPERNOVA', 102, footerTop + 206)
  } else if (template === 'passport') {
    ctx.save()
    ctx.setLineDash([16, 14])
    ctx.lineWidth = 5
    ctx.strokeStyle = 'rgba(26, 15, 56, 0.4)'
    ctx.beginPath()
    ctx.moveTo(64, footerTop + 8)
    ctx.lineTo(WIDTH - 64, footerTop + 8)
    ctx.stroke()
    ctx.restore()

    ctx.textBaseline = 'top'
    ctx.fillStyle = INK
    ctx.font = `800 38px ${displayFont}`
    ctx.fillText(`${handle} · ${options.kelas}`, 66, footerTop + 38)

    ctx.fillStyle = MUTED
    ctx.font = `700 28px ${bodyFont}`
    ctx.textAlign = 'right'
    ctx.fillText(timeText, WIDTH - 66, footerTop + 44)
    ctx.textAlign = 'left'

    const captionLines = options.caption ? wrapText(ctx, options.caption, WIDTH - 132, 2) : []
    ctx.fillStyle = '#3a2a66'
    ctx.font = `600 32px ${bodyFont}`
    captionLines.forEach((line, i) => ctx.fillText(line, 66, footerTop + 96 + i * 42))

    roundedRectPath(ctx, 64, HEIGHT - 112, WIDTH - 128, 62, 18)
    ctx.fillStyle = '#efe6ff'
    ctx.fill()
    ctx.lineWidth = 3
    ctx.strokeStyle = 'rgba(26, 15, 56, 0.25)'
    ctx.stroke()
    ctx.fillStyle = '#3a10a8'
    ctx.font = `800 24px ${bodyFont}`
    ctx.textBaseline = 'middle'
    ctx.fillText('13.01.2027', 96, HEIGHT - 81)
    ctx.textAlign = 'right'
    ctx.fillText('MAN 1 JEMBER', WIDTH - 96, HEIGHT - 81)
    ctx.textAlign = 'left'
  } else if (template === 'minimal') {
    ctx.textBaseline = 'top'
    ctx.textAlign = 'center'
    const captionLines = options.caption ? wrapText(ctx, options.caption, WIDTH - 160, 2) : []
    ctx.fillStyle = INK
    ctx.font = `600 34px ${bodyFont}`
    if (captionLines.length) {
      captionLines.forEach((line, i) => ctx.fillText(line, WIDTH / 2, footerTop + 26 + i * 44))
    }
    ctx.fillStyle = MUTED
    ctx.font = `700 26px ${bodyFont}`
    ctx.fillText(`${handle} · ${options.kelas} · JUMANJI 2027`, WIDTH / 2, HEIGHT - 96)
    ctx.textAlign = 'left'
  } else {
    // classic & sticker
    ctx.textBaseline = 'top'
    ctx.fillStyle = INK
    ctx.font = `800 40px ${displayFont}`
    ctx.fillText(`${handle} · ${options.kelas}`, 66, footerTop + 24)

    ctx.fillStyle = MUTED
    ctx.font = `700 28px ${bodyFont}`
    ctx.textAlign = 'right'
    ctx.fillText(timeText, WIDTH - 66, footerTop + 30)
    ctx.textAlign = 'left'

    const captionLines = options.caption ? wrapText(ctx, options.caption, WIDTH - 132, 2) : []
    ctx.fillStyle = '#3a2a66'
    ctx.font = `600 32px ${bodyFont}`
    captionLines.forEach((line, i) => ctx.fillText(line, 66, footerTop + 86 + i * 42))

    ctx.save()
    ctx.setLineDash([12, 12])
    ctx.lineWidth = 3
    ctx.strokeStyle = 'rgba(26, 15, 56, 0.2)'
    ctx.beginPath()
    ctx.moveTo(64, HEIGHT - 102)
    ctx.lineTo(WIDTH - 64, HEIGHT - 102)
    ctx.stroke()
    ctx.restore()

    ctx.fillStyle = VIOLET
    ctx.font = `800 24px ${bodyFont}`
    ctx.textBaseline = 'middle'
    ctx.fillText('SUPERNOVA · 13.01.27', 66, HEIGHT - 64)
    ctx.textAlign = 'right'
    ctx.fillStyle = INK
    ctx.fillText('MAN 1 JEMBER', WIDTH - 66, HEIGHT - 64)
    ctx.textAlign = 'left'
  }

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('Gagal membuat PNG.'))),
      'image/png',
    )
  })
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
