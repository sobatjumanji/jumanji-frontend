import {
  AdminError, checkAdminOrigin, loginAdmin, logoutAdmin, requireAdminSession,
} from '@/features/merchandise/admin/auth'
import { adminSearchLimit, type AdminMetrics, type AdminOrder } from '@/features/merchandise/admin/model'
import { merchDb } from '@/features/merchandise/server/db'
import { botBlockedMessage, isBlockedBot } from '@/lib/bot-id'

function reply(body: object, status = 200) {
  return Response.json(body, {
    status,
    headers: { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex, nofollow' },
  })
}

function failure(error: unknown) {
  if (error instanceof AdminError) return reply({ error: error.message }, error.status)
  // Database errors can contain order data; don't log query text, details, or input values.
  console.error('Merchandise admin request failed', error instanceof Error ? error.name : undefined)
  return reply({ error: 'Layanan admin sedang bermasalah. Coba lagi nanti.' }, 503)
}

async function input(request: Request): Promise<Record<string, unknown>> {
  if (request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    throw new AdminError(415, 'Format permintaan tidak didukung.')
  }
  try {
    const reader = request.body?.getReader()
    if (!reader) throw new Error()
    const decoder = new TextDecoder('utf-8', { fatal: true })
    let raw = ''
    let bytes = 0
    for (;;) {
      const chunk = await reader.read()
      if (chunk.done) break
      bytes += chunk.value.byteLength
      if (bytes > 4096) {
        await reader.cancel()
        throw new Error()
      }
      raw += decoder.decode(chunk.value, { stream: true })
    }
    const data: unknown = JSON.parse(raw + decoder.decode())
    if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error()
    return data as Record<string, unknown>
  } catch {
    throw new AdminError(400, 'Data permintaan tidak valid.')
  }
}

function text(value: unknown, max: number, min = 1) {
  const trimmed = typeof value === 'string' ? value.trim() : ''
  if (trimmed.length < min || trimmed.length > max || /[\u0000-\u001f\u007f]/.test(trimmed)) {
    throw new AdminError(400, 'Data permintaan tidak valid.')
  }
  return trimmed
}

export async function GET(request: Request) {
  try {
    if (request.headers.has('origin')) checkAdminOrigin(request)
    else if (['cross-site', 'same-site'].includes(request.headers.get('sec-fetch-site') ?? '')) {
      throw new AdminError(403, 'Permintaan harus berasal dari portal ini.')
    }
    await requireAdminSession()
    const sql = merchDb()
    const [metrics] = await sql<AdminMetrics[]>`
      SELECT
        count(*) FILTER (WHERE payment_status = 'paid')::int AS paid,
        coalesce(sum(total) FILTER (WHERE payment_status = 'paid'), 0)::float8 AS revenue,
        count(*) FILTER (WHERE payment_status = 'pending')::int AS pending,
        count(*) FILTER (WHERE payment_status = 'paid' AND ready_at IS NULL AND collected_at IS NULL)::int AS packing,
        count(*) FILTER (WHERE payment_status = 'paid' AND ready_at IS NOT NULL AND collected_at IS NULL)::int AS ready,
        count(*) FILTER (WHERE payment_status = 'paid' AND collected_at IS NOT NULL)::int AS collected
      FROM merchandise.merch_orders
    `
    return reply({ metrics })
  } catch (error) {
    return failure(error)
  }
}

export async function POST(request: Request) {
  try {
    checkAdminOrigin(request)
    const data = await input(request)
    if (data.action === 'login') {
      if (await isBlockedBot()) return reply({ error: botBlockedMessage }, 403)
      await loginAdmin(data.password)
      return reply({ ok: true })
    }
    if (data.action === 'logout') {
      await logoutAdmin()
      return reply({ ok: true })
    }
    await requireAdminSession()
    if (data.action === 'search') return await searchOrders(data)
    if (data.action === 'ready' || data.action === 'collect') {
      return await updateOrder(data.action, text(data.id, 128))
    }
    throw new AdminError(400, 'Tindakan tidak dikenal.')
  } catch (error) {
    return failure(error)
  }
}

async function searchOrders(data: Record<string, unknown>) {
  const value = text(data.query, 254, data.exactCode === true ? 1 : 2)
  const sql = merchDb()
  const orders = await sql<AdminOrder[]>`
    SELECT id, buyer_name, buyer_email, items, total, created_at, paid_at, ready_at,
           collected_at, pickup_code, payment_status
    FROM merchandise.merch_orders
    WHERE ${data.exactCode === true ? sql`pickup_code = ${value}` : sql`(
      pickup_code = upper(${value}) OR lower(pickup_code) = lower(${value}) OR
      strpos(lower(buyer_name), lower(${value})) > 0 OR
      strpos(lower(buyer_email), lower(${value})) > 0
    )`}
    ORDER BY (lower(pickup_code) = lower(${value})) DESC NULLS LAST, created_at DESC, id DESC
    LIMIT ${adminSearchLimit + 1}
  `
  return reply({ orders: orders.slice(0, adminSearchLimit), more: orders.length > adminSearchLimit })
}

async function updateOrder(action: 'ready' | 'collect', id: string) {
  const sql = merchDb()
  const [updated] = await sql<AdminOrder[]>`
    UPDATE merchandise.merch_orders
    SET ${action === 'ready' ? sql`ready_at = now()` : sql`
      collected_at = now(), ready_at = coalesce(ready_at, now())
    `}
    WHERE id = ${id} AND payment_status = 'paid' AND pickup_code IS NOT NULL
      AND collected_at IS NULL ${action === 'ready' ? sql`AND ready_at IS NULL` : sql``}
    RETURNING id, buyer_name, buyer_email, items, total, created_at, paid_at, ready_at,
              collected_at, pickup_code, payment_status
  `
  if (updated) return reply({ order: updated })

  const [order] = await sql<AdminOrder[]>`
    SELECT id, buyer_name, buyer_email, items, total, created_at, paid_at, ready_at,
           collected_at, pickup_code, payment_status
    FROM merchandise.merch_orders WHERE id = ${id}
  `
  if (!order) throw new AdminError(404, 'Pesanan tidak ditemukan.')
  if (order.collected_at) return reply({ order, error: 'Pesanan ini sudah diambil.' }, 409)
  if (order.payment_status !== 'paid' || !order.pickup_code) {
    return reply({ order, error: 'Pesanan belum bisa diserahkan. Periksa status pembayaran.' }, 409)
  }
  return reply({ order, error: 'Pesanan ini sudah ditandai siap diambil.' }, 409)
}
