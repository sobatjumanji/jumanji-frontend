import type { CSSProperties } from 'react'

export type PhotoAdjust = {
  scale: number
  x: number
  y: number
  rotate: number
  flipX: boolean
  cropTop: number
  cropRight: number
  cropBottom: number
  cropLeft: number
}

export const defaultPhotoAdjust: PhotoAdjust = {
  scale: 1,
  x: 0,
  y: 0,
  rotate: 0,
  flipX: false,
  cropTop: 0,
  cropRight: 0,
  cropBottom: 0,
  cropLeft: 0,
}

export const PHOTO_ADJUST_LIMITS = {
  scale: { min: 0.5, max: 2.5 },
  x: { min: -50, max: 50 },
  y: { min: -50, max: 50 },
  rotate: { min: -180, max: 180 },
  crop: { min: 0, max: 60, maxPair: 80 },
} as const

const round = (value: number) => Math.round(value * 100) / 100
const inRange = (value: unknown, min: number, max: number): value is number =>
  typeof value === 'number' && Number.isFinite(value) && value >= min && value <= max

export function isDefaultPhotoAdjust(adjust: PhotoAdjust | null | undefined): boolean {
  if (!adjust) return true
  return (
    adjust.scale === defaultPhotoAdjust.scale &&
    adjust.x === defaultPhotoAdjust.x &&
    adjust.y === defaultPhotoAdjust.y &&
    adjust.rotate === defaultPhotoAdjust.rotate &&
    adjust.flipX === defaultPhotoAdjust.flipX &&
    adjust.cropTop === defaultPhotoAdjust.cropTop &&
    adjust.cropRight === defaultPhotoAdjust.cropRight &&
    adjust.cropBottom === defaultPhotoAdjust.cropBottom &&
    adjust.cropLeft === defaultPhotoAdjust.cropLeft
  )
}

export function normalizePhotoAdjust(raw: unknown): PhotoAdjust | null {
  if (raw == null) return null
  if (typeof raw !== 'object' || Array.isArray(raw)) return null
  const input = raw as Record<string, unknown>

  const scale = input.scale ?? defaultPhotoAdjust.scale
  const x = input.x ?? defaultPhotoAdjust.x
  const y = input.y ?? defaultPhotoAdjust.y
  const rotate = input.rotate ?? defaultPhotoAdjust.rotate
  const flipX = input.flipX ?? defaultPhotoAdjust.flipX
  const cropTop = input.cropTop ?? defaultPhotoAdjust.cropTop
  const cropRight = input.cropRight ?? defaultPhotoAdjust.cropRight
  const cropBottom = input.cropBottom ?? defaultPhotoAdjust.cropBottom
  const cropLeft = input.cropLeft ?? defaultPhotoAdjust.cropLeft

  if (
    !inRange(scale, PHOTO_ADJUST_LIMITS.scale.min, PHOTO_ADJUST_LIMITS.scale.max) ||
    !inRange(x, PHOTO_ADJUST_LIMITS.x.min, PHOTO_ADJUST_LIMITS.x.max) ||
    !inRange(y, PHOTO_ADJUST_LIMITS.y.min, PHOTO_ADJUST_LIMITS.y.max) ||
    !inRange(rotate, PHOTO_ADJUST_LIMITS.rotate.min, PHOTO_ADJUST_LIMITS.rotate.max) ||
    typeof flipX !== 'boolean' ||
    !inRange(cropTop, PHOTO_ADJUST_LIMITS.crop.min, PHOTO_ADJUST_LIMITS.crop.max) ||
    !inRange(cropRight, PHOTO_ADJUST_LIMITS.crop.min, PHOTO_ADJUST_LIMITS.crop.max) ||
    !inRange(cropBottom, PHOTO_ADJUST_LIMITS.crop.min, PHOTO_ADJUST_LIMITS.crop.max) ||
    !inRange(cropLeft, PHOTO_ADJUST_LIMITS.crop.min, PHOTO_ADJUST_LIMITS.crop.max)
  ) {
    return null
  }

  const normalized: PhotoAdjust = {
    scale: round(scale),
    x: round(x),
    y: round(y),
    rotate: round(rotate),
    flipX,
    cropTop: round(cropTop),
    cropRight: round(cropRight),
    cropBottom: round(cropBottom),
    cropLeft: round(cropLeft),
  }

  if (
    normalized.cropTop + normalized.cropBottom > PHOTO_ADJUST_LIMITS.crop.maxPair ||
    normalized.cropLeft + normalized.cropRight > PHOTO_ADJUST_LIMITS.crop.maxPair
  ) {
    return null
  }

  return normalized
}

export function photoAdjustStyle(adjust?: PhotoAdjust | null): CSSProperties | undefined {
  if (!adjust || isDefaultPhotoAdjust(adjust)) return undefined
  const scaleX = adjust.flipX ? -adjust.scale : adjust.scale
  const style: CSSProperties = {
    transform: `translate(${adjust.x}%, ${adjust.y}%) rotate(${adjust.rotate}deg) scale(${scaleX}, ${adjust.scale})`,
    transformOrigin: 'center center',
  }
  if (adjust.cropTop || adjust.cropRight || adjust.cropBottom || adjust.cropLeft) {
    style.clipPath = `inset(${adjust.cropTop}% ${adjust.cropRight}% ${adjust.cropBottom}% ${adjust.cropLeft}%)`
  }
  return style
}
