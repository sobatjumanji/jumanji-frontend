import { createHmac, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'
import { isValidNis } from '../types'
import { hasDatabase, isMomenSchemaMissing, momenDb } from './db'
import { MomenError } from './http'

const USER_COOKIE = 'jumanji_momen_session'
const LEGACY_USER_COOKIE = 'jumanji_momen_user'
const ADMIN_COOKIE = 'jumanji_momen_admin'
const USER_TTL = 30 * 24 * 3600
const ADMIN_TTL = 4 * 3600

function sessionKey() {
  const configured = process.env.MOMEN_SESSION_KEY?.trim() || process.env.PHOTO_SESSION_KEY?.trim()
  if (configured && Buffer.byteLength(configured) >= 32) return configured
  if (process.env.NODE_ENV !== 'production') return 'jumanji-dev-momen-session-key-32bytes!'
  throw new Error('MOMEN_SESSION_KEY or PHOTO_SESSION_KEY must be configured (min 32 bytes)')
}

function hmac(value: string) {
  return createHmac('sha256', sessionKey()).update(value).digest('hex')
}

export function safeEqual(a: string, b: string) {
  return timingSafeEqual(Buffer.from(hmac(a), 'hex'), Buffer.from(hmac(b), 'hex'))
}

function adminCredential() {
  const user = process.env.PHOTO_ADMIN_USERNAME
  const pass = process.env.PHOTO_ADMIN_PASSWORD
  if (!user || !pass) throw new Error('PHOTO_ADMIN_USERNAME / PHOTO_ADMIN_PASSWORD not configured')
  return JSON.stringify([user, pass])
}

export function verifyAdminCredentials(username: string, password: string) {
  return safeEqual(JSON.stringify([username, password]), adminCredential())
}

export async function setParticipantSession(nis: string) {
  const exp = Math.floor(Date.now() / 1000) + USER_TTL
  const payload = `user.${nis}.${exp}`
  const sig = hmac(payload)
  const jar = await cookies()
  jar.set(USER_COOKIE, `${payload}.${sig}`, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: USER_TTL,
  })
  jar.set(LEGACY_USER_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/api/momen',
    maxAge: 0,
  })
}

export async function clearParticipantSession() {
  const jar = await cookies()
  jar.set(USER_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    maxAge: 0,
  })
  jar.set(LEGACY_USER_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/api/momen',
    maxAge: 0,
  })
}

export async function getParticipantNis(): Promise<string | null> {
  try {
    const jar = await cookies()
    const raw = jar.get(USER_COOKIE)?.value
    if (!raw || raw.length > 160) return null
    const parts = raw.split('.')
    if (parts.length !== 4) return null
    const [kind, nis, exp, sig] = parts
    if (kind !== 'user' || !isValidNis(nis) || !/^\d{10,12}$/.test(exp)) return null
    if (Date.now() >= Number(exp) * 1000) return null
    if (!safeEqual(sig, hmac(`user.${nis}.${exp}`))) return null
    return nis
  } catch {
    return null
  }
}

export async function requireParticipantNis() {
  const nis = await getParticipantNis()
  if (!nis) throw new MomenError(401, 'Masuk terlebih dahulu.')
  return nis
}

export async function setAdminSession() {
  const exp = Math.floor(Date.now() / 1000) + ADMIN_TTL
  const payload = `admin.momen.${exp}`
  const sig = hmac(`${payload}.${adminCredential()}`)
  const jar = await cookies()
  jar.set(ADMIN_COOKIE, `${payload}.${sig}`, {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    path: '/api/momen',
    maxAge: ADMIN_TTL,
  })
}

export async function clearAdminSession() {
  const jar = await cookies()
  jar.set(ADMIN_COOKIE, '', {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    path: '/api/momen',
    maxAge: 0,
  })
}

export async function isAdminSession(): Promise<boolean> {
  try {
    const jar = await cookies()
    const raw = jar.get(ADMIN_COOKIE)?.value
    if (!raw || raw.length > 180) return false
    const parts = raw.split('.')
    if (parts.length !== 4) return false
    const [kind, scope, exp, sig] = parts
    if (kind !== 'admin' || scope !== 'momen' || !/^\d{10,12}$/.test(exp)) return false
    if (Date.now() >= Number(exp) * 1000) return false
    return safeEqual(sig, hmac(`admin.momen.${exp}.${adminCredential()}`))
  } catch {
    return false
  }
}

export async function requireMomenAdmin() {
  if (!(await isAdminSession())) throw new MomenError(401, 'Masuk sebagai panitia terlebih dahulu.')
}

export async function limitMomenRate(request: Request, bucket: string, ipLimit: number, globalLimit: number) {
  if (!hasDatabase()) return
  const sql = momenDb()
  const ip = process.env.VERCEL
    ? request.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
    : 'local'
  const ipKey = hmac(`rate:${bucket}:${ip}`)
  const globalKey = hmac(`rate:${bucket}:all`)

  try {
    const allowed = await sql.begin(async (tx) => {
      await tx`DELETE FROM momen.rate_limits WHERE expires_at <= now()`
      for (const [index, key] of [ipKey, globalKey].entries()) {
        const limit = index === 0 ? ipLimit : globalLimit
        const rows = await tx`
          INSERT INTO momen.rate_limits (key, attempts, expires_at)
          VALUES (${key}, 1, now() + interval '15 minutes')
          ON CONFLICT (key) DO UPDATE SET attempts = momen.rate_limits.attempts + 1
          WHERE momen.rate_limits.attempts < ${limit}
          RETURNING key
        `
        if (!rows.length) return false
      }
      return true
    })
    if (!allowed) throw new MomenError(429, 'Terlalu banyak percobaan. Coba lagi nanti.')
  } catch (error) {
    if (error instanceof MomenError) throw error
    if (isMomenSchemaMissing(error)) {
      throw new MomenError(503, 'Database momen belum siap. Jalankan migrasi 011-momen.sql.')
    }
    throw error
  }
}
