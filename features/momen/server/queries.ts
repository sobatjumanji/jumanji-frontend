import type { AdminMoment, MomenSessionUser, PolaroidTemplateId, PublicMoment } from '../types'
import { hasDatabase, isMomenSchemaMissing, momenDb } from './db'
import { MomenError } from './http'

type PublicRow = {
  id: string
  username: string
  kelas: string
  caption: string
  template: PolaroidTemplateId
  swapped: boolean
  created_at: Date
  like_count: string | number
  liked_by_me: boolean | null
}

type AdminRow = PublicRow & {
  nis: string
  is_hidden: boolean
  is_panitia_pick: boolean
}

export function momentPhotoUrls(id: string) {
  return {
    primaryUrl: `/api/momen/photo/${id}/primary`,
    secondaryUrl: `/api/momen/photo/${id}/secondary`,
  }
}

function mapPublicRow(row: PublicRow): PublicMoment {
  const { primaryUrl, secondaryUrl } = momentPhotoUrls(row.id)
  return {
    id: row.id,
    username: row.username,
    kelas: row.kelas,
    caption: row.caption,
    template: row.template,
    swapped: row.swapped,
    primaryUrl,
    secondaryUrl,
    likeCount: Number(row.like_count ?? 0),
    likedByMe: Boolean(row.liked_by_me),
    createdAt: row.created_at.toISOString(),
  }
}

export async function getPublicMoments(viewerNis: string | null): Promise<PublicMoment[]> {
  if (!hasDatabase()) return []
  const sql = momenDb()
  try {
    const rows = await sql<PublicRow[]>`
      SELECT
        m.id,
        m.username,
        m.kelas,
        m.caption,
        m.template,
        m.swapped,
        m.created_at,
        COUNT(l.nis)::int AS like_count,
        ${viewerNis ? sql`COALESCE(BOOL_OR(l.nis = ${viewerNis}), false)` : sql`false`} AS liked_by_me
      FROM momen.moments m
      LEFT JOIN momen.likes l ON l.moment_id = m.id
      WHERE NOT m.is_hidden
      GROUP BY m.id
      ORDER BY like_count DESC, m.created_at DESC
    `
    return rows.map(mapPublicRow)
  } catch (error) {
    if (isMomenSchemaMissing(error)) return []
    throw error
  }
}

export async function getParticipantSessionUser(nis: string): Promise<MomenSessionUser | null> {
  if (!hasDatabase()) return null
  const sql = momenDb()
  try {
    const [row] = await sql<{ username: string; kelas: string; moment_id: string | null }[]>`
      SELECT p.username, p.kelas, m.id AS moment_id
      FROM momen.participants p
      LEFT JOIN momen.moments m ON m.nis = p.nis
      WHERE p.nis = ${nis}
      LIMIT 1
    `
    if (!row) return null
    return {
      username: row.username,
      kelas: row.kelas,
      hasUploaded: Boolean(row.moment_id),
      uploadedMomentId: row.moment_id,
    }
  } catch (error) {
    if (isMomenSchemaMissing(error)) return null
    throw error
  }
}

export async function upsertParticipant(nis: string, username: string, kelas: string): Promise<MomenSessionUser> {
  if (!hasDatabase()) {
    throw new MomenError(503, 'Database belum terhubung.')
  }
  const sql = momenDb()
  try {
    await sql`
      INSERT INTO momen.participants (nis, username, kelas, updated_at)
      VALUES (${nis}, ${username}, ${kelas}, now())
      ON CONFLICT (nis) DO UPDATE
      SET username = EXCLUDED.username, kelas = EXCLUDED.kelas, updated_at = now()
    `
    const [moment] = await sql<{ id: string }[]>`
      SELECT id FROM momen.moments WHERE nis = ${nis} LIMIT 1
    `
    return {
      username,
      kelas,
      hasUploaded: Boolean(moment),
      uploadedMomentId: moment?.id ?? null,
    }
  } catch (error) {
    if (isMomenSchemaMissing(error)) {
      throw new MomenError(503, 'Database momen belum siap. Jalankan migrasi 011-momen.sql.')
    }
    throw error
  }
}

export async function toggleMomentLike(momentId: string, nis: string): Promise<{ liked: boolean; likeCount: number }> {
  if (!hasDatabase()) throw new MomenError(503, 'Database belum terhubung.')
  const sql = momenDb()
  try {
    return await sql.begin(async (tx) => {
      const [exists] = await tx<{ id: string }[]>`
        SELECT id FROM momen.moments WHERE id = ${momentId} AND NOT is_hidden LIMIT 1
      `
      if (!exists) throw new MomenError(404, 'Momen tidak ditemukan.')

      const [existing] = await tx<{ moment_id: string }[]>`
        SELECT moment_id FROM momen.likes WHERE moment_id = ${momentId} AND nis = ${nis} LIMIT 1
      `
      let liked = false
      if (existing) {
        await tx`DELETE FROM momen.likes WHERE moment_id = ${momentId} AND nis = ${nis}`
        liked = false
      } else {
        await tx`
          INSERT INTO momen.likes (moment_id, nis)
          VALUES (${momentId}, ${nis})
          ON CONFLICT DO NOTHING
        `
        liked = true
      }

      const [agg] = await tx<{ count: number }[]>`
        SELECT COUNT(*)::int AS count FROM momen.likes WHERE moment_id = ${momentId}
      `
      return { liked, likeCount: Number(agg?.count ?? 0) }
    })
  } catch (error) {
    if (error instanceof MomenError) throw error
    if (isMomenSchemaMissing(error)) {
      throw new MomenError(503, 'Database momen belum siap. Jalankan migrasi 011-momen.sql.')
    }
    throw error
  }
}

export async function getAdminMoments(): Promise<AdminMoment[]> {
  if (!hasDatabase()) throw new MomenError(503, 'Database belum terhubung.')
  const sql = momenDb()
  try {
    const rows = await sql<AdminRow[]>`
      SELECT
        m.id,
        m.nis,
        m.username,
        m.kelas,
        m.caption,
        m.template,
        m.swapped,
        m.is_hidden,
        m.is_panitia_pick,
        m.created_at,
        COUNT(l.nis)::int AS like_count,
        false AS liked_by_me
      FROM momen.moments m
      LEFT JOIN momen.likes l ON l.moment_id = m.id
      GROUP BY m.id
      ORDER BY like_count DESC, m.created_at DESC
    `
    return rows.map((row) => ({
      ...mapPublicRow(row),
      nis: row.nis,
      isHidden: row.is_hidden,
      isPanitiaPick: row.is_panitia_pick,
    }))
  } catch (error) {
    if (isMomenSchemaMissing(error)) {
      throw new MomenError(503, 'Database momen belum siap. Jalankan migrasi 011-momen.sql.')
    }
    throw error
  }
}
