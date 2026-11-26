import { randomUUID } from 'node:crypto'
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

export async function driveFileId() {
  const bearer = await driveToken()
  const response = await fetch('https://www.googleapis.com/drive/v3/files/generateIds?count=1&space=drive', {
    headers: { Authorization: `Bearer ${bearer}` },
    signal: AbortSignal.timeout(6000),
  })
  if (!response.ok) throw new Error(`Drive ID allocation failed (${response.status})`)
  const { ids } = await response.json()
  const id: unknown = ids?.[0]
  if (typeof id !== 'string' || !/^[\w-]+$/.test(id)) throw new Error('Invalid Drive file id')
  return id
}

export async function driveUpload(id: string, data: Buffer, mime: string, scope: string, role: string, personId: string) {
  const folder = requiredEnv('GOOGLE_DRIVE_FOLDER_ID')
  const bearer = await driveToken()
  const extension = mime === 'image/jpeg' ? 'jpg' : 'png'
  const boundary = `jumanji_${randomUUID()}`
  const metadata = JSON.stringify({
    id,
    name: `${scope}-${role}-${personId}.${extension}`,
    parents: [folder],
    mimeType: mime,
  })
  const body = Buffer.concat([
    Buffer.from(`--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${metadata}\r\n--${boundary}\r\nContent-Type: ${mime}\r\n\r\n`),
    data,
    Buffer.from(`\r\n--${boundary}--\r\n`),
  ])
  const response = await fetch('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${bearer}`,
      'Content-Type': `multipart/related; boundary=${boundary}`,
    },
    body: new Uint8Array(body),
    signal: AbortSignal.timeout(18_000),
  })
  if (!response.ok) throw new Error(`Drive upload failed (${response.status})`)
  const uploaded = await response.json()
  if (uploaded.id !== id) throw new Error('Unexpected Drive file id')
}

export async function driveTrash(id: string) {
  const bearer = await driveToken()
  const response = await fetch(`https://www.googleapis.com/drive/v3/files/${encodeURIComponent(id)}?fields=id,trashed`, {
    method: 'PATCH',
    headers: { Authorization: `Bearer ${bearer}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ trashed: true }),
    signal: AbortSignal.timeout(12_000),
  })
  // Not found also covers files already manually deleted from Drive.
  if (!response.ok && response.status !== 404) throw new Error(`Could not trash Drive file (${response.status})`)
}
