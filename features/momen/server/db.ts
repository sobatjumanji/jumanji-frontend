import postgres from 'postgres'
import { supabasePoolerCa } from '@/features/photo-portal/server/supabase-ca'

let db: ReturnType<typeof postgres> | undefined

export function hasDatabase() {
  return Boolean(process.env.DATABASE_URL)
}

export function momenDb() {
  if (!db) {
    const url = process.env.DATABASE_URL
    if (!url) throw new Error('DATABASE_URL is not configured')
    const host = new URL(url).hostname
    const isSupabasePooler = /^[a-z0-9-]+\.pooler\.supabase\.com$/i.test(host)
    db = postgres(url, {
      max: 4,
      prepare: false,
      connect_timeout: 8,
      idle_timeout: 20,
      ...(isSupabasePooler
        ? { ssl: { ca: supabasePoolerCa, rejectUnauthorized: true } }
        : process.env.VERCEL ? { ssl: 'verify-full' as const } : {}),
      connection: { application_name: 'jumanji-momen', statement_timeout: 12_000 },
    })
  }
  return db
}

export function isMomenSchemaMissing(error: unknown) {
  const code = (error as { code?: unknown } | null)?.code
  return code === '42P01' || code === '3F000'
}
