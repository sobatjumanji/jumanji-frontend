import { sign } from 'node:crypto'

const tokenUrl = 'https://oauth2.googleapis.com/token'

const encode = (value: object) => Buffer.from(JSON.stringify(value)).toString('base64url')

export async function appendRegistration(nama: string, instansi: string) {
  const spreadsheetId = process.env.WEBINAR_SPREADSHEET_ID?.trim()
  const email = process.env.WEBINAR_GOOGLE_CLIENT_EMAIL?.trim()
  const privateKey = process.env.WEBINAR_GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n').trim()
  const tab = process.env.WEBINAR_SHEET_TAB?.trim() || 'Pendaftaran'

  if (!spreadsheetId || !email || !privateKey) return false

  const now = Math.floor(Date.now() / 1000)
  const claims = `${encode({ alg: 'RS256', typ: 'JWT' })}.${encode({
    iss: email,
    scope: 'https://www.googleapis.com/auth/spreadsheets',
    aud: tokenUrl,
    iat: now,
    exp: now + 3600,
  })}`
  const signature = sign('RSA-SHA256', Buffer.from(claims), privateKey).toString('base64url')
  const tokenResponse = await fetch(tokenUrl, {
    method: 'POST',
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion: `${claims}.${signature}`,
    }),
    signal: AbortSignal.timeout(8000),
  })
  if (!tokenResponse.ok) throw new Error(`Google token request failed (${tokenResponse.status})`)
  const { access_token: token } = await tokenResponse.json()
  if (typeof token !== 'string' || !token) throw new Error('Missing Google access token')

  const range = `'${tab.replaceAll("'", "''")}'!A:B`
  const valuesUrl = `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(spreadsheetId)}/values`
  const response = await fetch(
    `${valuesUrl}/${encodeURIComponent(range)}:append?valueInputOption=RAW&insertDataOption=INSERT_ROWS`,
    {
      method: 'POST',
      headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({ values: [[nama, instansi]] }),
      signal: AbortSignal.timeout(8000),
    },
  )
  if (!response.ok) throw new Error(`Google Sheets append failed (${response.status})`)

  return true
}
