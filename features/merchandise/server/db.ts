import postgres from 'postgres'
import { supabasePoolerCa } from '@/features/photo-portal/server/supabase-ca'

let db: ReturnType<typeof postgres> | undefined

export function merchDb() {
  if (!db) {
    const url = process.env.DATABASE_URL
    if (!url) throw new Error('DATABASE_URL is not configured')
    const isSupabase = /^[a-z0-9-]+\.pooler\.supabase\.com$/i.test(new URL(url).hostname)
    db = postgres(url, {
      max: 2,
      prepare: false,
      connect_timeout: 8,
      idle_timeout: 20,
      ...(isSupabase
        ? { ssl: { ca: supabasePoolerCa, rejectUnauthorized: true } }
        : process.env.VERCEL ? { ssl: 'verify-full' as const } : {}),
      connection: { application_name: 'jumanji-merchandise', statement_timeout: 12_000 },
    })
  }
  return db
}
