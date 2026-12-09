export const roles = [
  { id: 'soji', label: 'Soji', placement: 'Daftar Sobat Jumanji', group: 'kampus' },
  { id: 'koji', label: 'Koji', placement: 'Bagian atas halaman kampus', group: 'kampus' },
  { id: 'panitia', label: 'Panitia', placement: 'Kartu Panitia', group: 'panitia' },
] as const

export type Role = (typeof roles)[number]

export type Person = {
  id: string
  scope: string
  role: Role['id']
  name: string
  detail: string
  uploadedAt: string | null
  photoUrl: string | null
}

export type PortalSession = { scope: string | null; people: Person[] }

export const emptySession: PortalSession = { scope: null, people: [] }
export const panitiaScope = 'panitia'
export const defaultPreviewCampus = 'unair'

export class PortalError extends Error {
  constructor(message: string, readonly status: number) {
    super(message)
  }
}

export async function portalRequest<T>(
  action: 'session' | 'access' | 'leave' | 'upload' | 'remove-photo',
  init?: RequestInit,
): Promise<T> {
  const response = await fetch(`/api/photo-portal/${action}`, {
    cache: 'no-store',
    credentials: 'same-origin',
    ...init,
  })
  const data = await response.json().catch(() => null)
  if (!response.ok || data === null) {
    throw new PortalError(
      typeof data?.error === 'string'
        ? data.error
        : 'Portal belum bisa merespons. Coba lagi sebentar.',
      response.status,
    )
  }
  return data as T
}

export function portalErrorText(error: unknown) {
  return error instanceof PortalError
    ? error.message
    : 'Koneksi terputus. Periksa internetmu, lalu coba lagi.'
}
