import { requiredEnv } from './http'

let token: { value: string; expires: number } | undefined

async function driveToken() {
  if (token && token.expires > Date.now()) return token.value
  const response = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    body: new URLSearchParams({
      client_id: requiredEnv('GOOGLE_DRIVE_CLIENT_ID'),
      client_secret: requiredEnv('GOOGLE_DRIVE_CLIENT_SECRET'),
      refresh_token: requiredEnv('GOOGLE_DRIVE_REFRESH_TOKEN'),
      grant_type: 'refresh_token',
    }),
    signal: AbortSignal.timeout(8000),
  })
  if (!response.ok) throw new Error(`Drive token refresh failed (${response.status})`)
  const { access_token: value, expires_in: seconds } = await response.json()
  if (typeof value !== 'string' || typeof seconds !== 'number') throw new Error('Invalid Drive token response')
  token = { value, expires: Date.now() + (seconds - 60) * 1000 }
  return value
}

export async function driveDownload(id: string, { redirect = 'follow' }: Pick<RequestInit, 'redirect'> = {}) {
  const bearer = await driveToken()
  return fetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(id)}?alt=media`, {
    cache: 'no-store',
    headers: { Authorization: `Bearer ${bearer}` },
    redirect,
    signal: AbortSignal.timeout(12_000),
  })
}

export async function driveTrash(id: string) {
  const bearer = await driveToken()
  const response = await fetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(id)}?fields=id,trashed`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${bearer}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ trashed: true }),
    signal: AbortSignal.timeout(12_000),
  })
  await response.body?.cancel()
  if (!response.ok && response.status !== 404) throw new Error(`Could not trash Drive file (${response.status})`)
}
