import { createHmac, timingSafeEqual } from 'node:crypto'
import { cookies } from 'next/headers'
import { campuses } from '@/features/campuses/data'
import { database } from './db'
import { PortalError, requiredEnv } from './http'

const campusSlugs = new Set(campuses.map(({ slug }) => slug))
export const validScope = (scope: string) => scope === 'panitia' || campusSlugs.has(scope)

type Kind = 'participant' | 'admin'
const cookieNames = { participant: 'jumanji_photo_scope', admin: 'jumanji_photo_admin' }
const ttl = { participant: 8 * 3600, admin: 4 * 3600 }
const cookieOptions = { httpOnly: true, sameSite: 'strict' as const, secure: process.env.NODE_ENV === 'production', path: '/api/photo-portal' }

function mac(value: string) {
  const key = requiredEnv('PHOTO_SESSION_KEY')
  if (Buffer.byteLength(key) < 32) throw new Error('PHOTO_SESSION_KEY must have at least 32 bytes')
  return createHmac('sha256', key).update(value).digest('hex')
}

export function equals(a: string, b: string) {
  return timingSafeEqual(Buffer.from(mac(a), 'hex'), Buffer.from(mac(b), 'hex'))
}

export function campusSecret(scope: string): string | null {
  const secrets: unknown = JSON.parse(requiredEnv('PHOTO_SCOPE_SECRETS'))
  if (!secrets || typeof secrets !== 'object' || Array.isArray(secrets)) {
    throw new Error('PHOTO_SCOPE_SECRETS must be a JSON object')
  }
  const secret = (secrets as Record<string, unknown>)[scope]
  return typeof secret === 'string' && secret.trim().length >= 12 ? secret.trim() : null
}

function credential(kind: Kind, scope: string) {
  if (kind === 'admin') {
    return JSON.stringify([requiredEnv('PHOTO_ADMIN_USERNAME'), requiredEnv('PHOTO_ADMIN_PASSWORD')])
  }
  return campusSecret(scope)
}

function signature(payload: string, secret: string) {
  return mac(JSON.stringify(['session', payload, secret]))
}

export async function setSession(kind: Kind, scope: string) {
  const secret = credential(kind, scope)
  if (!secret) throw new Error('Missing scope secret')
  const payload = `${kind}.${scope}.${Math.floor(Date.now() / 1000) + ttl[kind]}`
  const jar = await cookies()
  jar.set(cookieNames[kind], `${payload}.${signature(payload, secret)}`, { ...cookieOptions, maxAge: ttl[kind] })
}

export async function clearSession(kind: Kind) {
  const jar = await cookies()
  jar.set(cookieNames[kind], '', { ...cookieOptions, maxAge: 0 })
}

export async function sessionScope(kind: Kind) {
  const jar = await cookies()
  const raw = jar.get(cookieNames[kind])?.value
  if (!raw || raw.length > 180) return null
  const parts = raw.split('.')
  const [label, scope, exp, sig] = parts
  if (parts.length !== 4 || label !== kind || !/^\d{10,12}$/.test(exp) || Date.now() >= Number(exp) * 1000) {
    return null
  }
  if (kind === 'admin' ? scope !== 'admin' : !validScope(scope)) return null
  const secret = credential(kind, scope)
  if (!secret || !equals(sig, signature(`${kind}.${scope}.${exp}`, secret))) return null
  return scope
}

export async function requireAdmin() {
  if (!(await sessionScope('admin'))) throw new PortalError(401, 'Masuk sebagai admin terlebih dahulu.')
}

export async function requireParticipant() {
  const scope = await sessionScope('participant')
  if (!scope) throw new PortalError(401, 'Masukkan kode akses terlebih dahulu.')
  return scope
}

export function requireUploadsOpen() {
  const end = process.env.PHOTO_PORTAL_CLOSES_AT
  if (!end) return
  const endTime = Date.parse(end)
  if (!Number.isFinite(endTime)) throw new Error('Invalid PHOTO_PORTAL_CLOSES_AT')
  if (Date.now() >= endTime) throw new PortalError(403, 'Periode unggah foto sudah ditutup.')
}

export async function limitAccess(request: Request, scope: string) {
  const sql = database()
  // Vercel sets this header from the real connection rather than forwarding client input.
  const ip = process.env.VERCEL ? request.headers.get('x-vercel-forwarded-for')?.split(',')[0]?.trim() : 'local'
  const ipKey = mac(`rate:${scope}:${ip || 'unknown'}`)
  const scopeKey = mac(`rate:${scope}:all`)
  const limits = scope === 'admin' ? [8, 30] : [20, 160]
  const allowed = await sql.begin(async (tx) => {
    await tx`DELETE FROM photo_portal.access_limits WHERE expires_at <= now()`
    for (const [index, key] of [ipKey, scopeKey].entries()) {
      const rows = await tx`
        INSERT INTO photo_portal.access_limits (key, attempts, expires_at)
        VALUES (${key}, 1, now() + interval '15 minutes')
        ON CONFLICT (key) DO UPDATE SET attempts = photo_portal.access_limits.attempts + 1
        WHERE photo_portal.access_limits.attempts < ${limits[index]}
        RETURNING key
      `
      if (!rows.length) return false
    }
    return true
  })
  if (!allowed) throw new PortalError(429, 'Terlalu banyak percobaan. Coba lagi dalam 15 menit.')
}
