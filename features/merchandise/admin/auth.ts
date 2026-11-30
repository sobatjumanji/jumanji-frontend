import { createHmac, randomBytes, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'

const cookieName = 'jumanji_merch_admin'
const ttl = 4 * 60 * 60
const cookieOptions = {
  httpOnly: true,
  sameSite: 'strict' as const,
  secure: process.env.NODE_ENV === 'production',
  path: '/api/merchandise/admin',
}

export class AdminError extends Error {
  constructor(public status: number, message: string) {
    super(message)
  }
}

export function checkAdminOrigin(request: Request) {
  const configured = process.env.MERCH_ORIGIN
  if (!configured) throw new Error('MERCH_ORIGIN is not configured')
  const expected = new URL(configured).origin
  if (
    request.headers.get('origin') !== expected ||
    request.headers.get('sec-fetch-site') === 'cross-site'
  ) {
    throw new AdminError(403, 'Permintaan harus berasal dari portal ini.')
  }
}

function credentials() {
  const password = process.env.MERCH_ADMIN_PASSWORD
  const key = process.env.MERCH_SESSION_KEY
  if (!password || password.length > 256 || !key || Buffer.byteLength(key) < 32) {
    throw new Error('Merchandise admin credentials are not configured')
  }
  return { password, key }
}

function mac(key: string, ...parts: string[]) {
  return createHmac('sha256', key).update(JSON.stringify(parts)).digest()
}

const windowMs = 15 * 60 * 1000
let windowEnds = 0
let failures = 0

export async function loginAdmin(value: unknown) {
  if (typeof value !== 'string' || !value || value.length > 256) {
    throw new AdminError(400, 'Kata sandi tidak valid.')
  }
  const { key, password } = credentials()
  const now = Date.now()
  if (now >= windowEnds) {
    windowEnds = now + windowMs
    failures = 0
  }
  // Best-effort, per-instance backstop. Use an edge rate limit for distributed attempts.
  if (failures >= 20) throw new AdminError(429, 'Terlalu banyak percobaan. Tunggu 15 menit.')
  if (!timingSafeEqual(mac(key, 'login', value), mac(key, 'login', password))) {
    failures++
    throw new AdminError(401, 'Kata sandi tidak cocok.')
  }
  const payload = `${Math.floor(now / 1000) + ttl}.${randomBytes(16).toString('hex')}`
  const signature = mac(key, 'merch-admin', payload, password).toString('hex')
  const jar = await cookies()
  jar.set(cookieName, `${payload}.${signature}`, { ...cookieOptions, maxAge: ttl })
}

export async function logoutAdmin() {
  const jar = await cookies()
  jar.set(cookieName, '', { ...cookieOptions, maxAge: 0 })
}

export async function requireAdminSession() {
  const jar = await cookies()
  const token = jar.get(cookieName)?.value
  const match = token?.match(/^(\d{10,12})\.([a-f0-9]{32})\.([a-f0-9]{64})$/)
  if (match && Date.now() < Number(match[1]) * 1000) {
    const { key, password } = credentials()
    const expected = mac(key, 'merch-admin', `${match[1]}.${match[2]}`, password)
    if (timingSafeEqual(Buffer.from(match[3], 'hex'), expected)) return
  }
  throw new AdminError(401, 'Sesi berakhir. Silakan masuk kembali.')
}
