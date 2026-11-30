import { verifyNotification } from '@/features/merchandise/server/midtrans'
import { syncPayment } from '@/features/merchandise/server/orders'
import { sendReceipt } from '@/features/merchandise/server/receipt'

export async function POST(request: Request) {
  let payload: Record<string, unknown>
  try {
    const raw = await request.text()
    if (raw.length > 16_384) return new Response(null, { status: 413 })
    payload = JSON.parse(raw)
    if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
      return new Response(null, { status: 400 })
    }
  } catch { return new Response(null, { status: 400 }) }

  try {
    if (!verifyNotification(payload)) return new Response(null, { status: 401 })
    const order = await syncPayment(payload.order_id)
    if (order?.payment_status === 'paid') await sendReceipt(order.id)
    return Response.json({ ok: true })
  } catch (err) {
    console.error('Merchandise notification reconciliation or receipt delivery failed', {
      orderId: typeof payload.order_id === 'string' && /^JM-[a-f0-9]{32}$/.test(payload.order_id) ? payload.order_id : undefined,
      error: err instanceof Error ? err.name : 'unknown error',
    })
    // Leave the payment recorded if email fails; Midtrans retries non-2xx notifications.
    return new Response(null, { status: 503 })
  }
}
