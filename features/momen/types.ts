export type PolaroidTemplateId = 'classic' | 'night' | 'sticker' | 'passport' | 'minimal'

export const POLAROID_TEMPLATES: readonly { id: PolaroidTemplateId; label: string }[] = [
  { id: 'classic', label: 'Classic' },
  { id: 'night', label: 'Night' },
  { id: 'sticker', label: 'Sticker' },
  { id: 'passport', label: 'Paspor' },
  { id: 'minimal', label: 'Putih' },
]

export const TEMPLATE_IDS: readonly PolaroidTemplateId[] = POLAROID_TEMPLATES.map((t) => t.id)

export type MomenSessionUser = {
  username: string
  kelas: string
  hasUploaded: boolean
  uploadedMomentId: string | null
}

export type PublicMoment = {
  id: string
  username: string
  kelas: string
  caption: string
  template: PolaroidTemplateId
  swapped: boolean
  primaryUrl: string
  secondaryUrl: string
  likeCount: number
  likedByMe: boolean
  createdAt: string
}

export type AdminMoment = PublicMoment & {
  nis: string
  isHidden: boolean
  isPanitiaPick: boolean
}

export type LocalCapture = {
  id: string
  primaryBlob: Blob
  secondaryBlob: Blob
  swapped: boolean
  template: PolaroidTemplateId
  caption: string
  createdAt: string
  uploadedMomentId: string | null
}

export const GRADE_XII_CLASSES = [
  'XII-1',
  'XII-2',
  'XII-3',
  'XII-4',
  'XII-5',
  'XII-6',
  'XII-7',
  'XII-8',
  'XII-9',
  'XII-10',
  'XII-11',
  'XII-12',
] as const

export function isValidNis(value: string) {
  return /^24\d{4}$/.test(value)
}

export function isPolaroidTemplate(value: unknown): value is PolaroidTemplateId {
  return typeof value === 'string' && (TEMPLATE_IDS as readonly string[]).includes(value)
}

const timeFormatter = new Intl.DateTimeFormat('id-ID', {
  hour: '2-digit',
  minute: '2-digit',
  timeZone: 'Asia/Jakarta',
})

export function formatWibTime(iso: string) {
  const date = new Date(iso)
  if (!Number.isFinite(date.getTime())) return ''
  return `${timeFormatter.format(date).replace('.', ':')} WIB`
}
