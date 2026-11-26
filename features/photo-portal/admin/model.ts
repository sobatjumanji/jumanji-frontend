export type AdminPerson = {
  id: string
  scope: string
  role: 'soji' | 'koji' | 'minji' | 'panji' | 'pacil' | 'koorwil'
  name: string
  detail: string
  uploadedAt: string | null
  isMock: boolean
  driveFileId: string | null
}

export type CampusScope = { slug: string; short: string; name: string }
export type RosterEdit = { scope: string; role: AdminPerson['role']; name: string; detail: string }

export const staffScope = 'panitia'
export const campusRoles = ['soji', 'koji'] as const
export const staffRoles = ['minji', 'panji', 'pacil', 'koorwil'] as const
export const roleLabels: Record<AdminPerson['role'], string> = {
  soji: 'Soji',
  koji: 'Koji',
  minji: 'Minji',
  panji: 'Panji',
  pacil: 'Pacil',
  koorwil: 'Koorwil',
}

export const hasPhoto = (person: AdminPerson) => Boolean(person.uploadedAt || person.driveFileId)

export function getCoverage(people: AdminPerson[]) {
  let total = 0
  let uploaded = 0
  let hasKoji = false
  let hasSoji = false
  for (const person of people) {
    if (person.isMock) continue
    total++
    if (hasPhoto(person)) uploaded++
    if (person.role === 'koji') hasKoji = true
    if (person.role === 'soji') hasSoji = true
  }
  return { total, uploaded, pending: total - uploaded, hasKoji, hasSoji }
}

export const scopeTitle = (scope: string, campuses: CampusScope[]) =>
  scope === staffScope ? 'Panitia' : (campuses.find(({ slug }) => slug === scope)?.short ?? scope)

export const scopeName = (scope: string, campuses: CampusScope[]) =>
  scope === staffScope ? 'Panitia' : (campuses.find(({ slug }) => slug === scope)?.name ?? scope)

export class PortalError extends Error {
  constructor(message: string, public status: number) {
    super(message)
  }
}

export async function portalRequest<T>(
  action: 'admin' | 'admin-access' | 'admin-leave' | 'roster' | 'upload',
  fallback: string,
  method = 'GET',
  payload?: object,
  signal?: AbortSignal,
): Promise<T> {
  let response: Response
  try {
    response = await fetch(`/api/photo-portal/${action}`, {
      method,
      signal,
      cache: 'no-store',
      credentials: 'same-origin',
      ...(payload && {
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      }),
    })
  } catch {
    throw new PortalError('Tidak dapat terhubung. Periksa koneksi lalu coba lagi.', 0)
  }

  const data = await response.json().catch(() => null)
  if (!response.ok || !data) {
    throw new PortalError(typeof data?.error === 'string' ? data.error : fallback, response.status)
  }
  return data as T
}

export const sessionExpired = (error: unknown) => error instanceof PortalError && error.status === 401
export const errorMessage = (error: unknown, fallback: string) =>
  error instanceof PortalError ? error.message : fallback
