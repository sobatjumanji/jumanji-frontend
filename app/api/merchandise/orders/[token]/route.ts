import QRCode from 'qrcode'
import { merchOrigin } from '@/features/merchandise/server/config'
import { isMidtransSandbox } from '@/features/merchandise/server/midtrans'
import { findOrder, syncPayment, type Order } from '@/features/merchandise/server/orders'
import { sendReceipt } from '@/features/merchandise/server/receipt'

const headers = { 'Cache-Control': 'private, no-store' }

type Context = { params: Promise<{ token: string }> }

function isSandboxOrder(order: Order) {
  return isMidtransSandbox() && !!order.payment_qr_url &&
    new URL(order.payment_qr_url).origin === 'https://api.sandbox.midtrans.com'
}

async function orderResponse(order: Order, receiptAccepted = !!order.receipt_sent_at, receiptFailed = false) {
  const {
    id, buyer_name, buyer_email, items, total, payment_status,
    created_at, paid_at, ready_at, collected_at,
  } = order
  const pickup_code = payment_status === 'paid' && !collected_at ? order.pickup_code : null
  return Response.json({
    id, buyer_name, buyer_email, items, total, payment_status,
    payment_qr_url: payment_status === 'pending' ? order.payment_qr_url : null,
    pickup_code,
    pickupQr: pickup_code ? await QRCode.toDataURL(pickup_code, { width: 224, margin: 4 }) : null,
    created_at, paid_at, ready_at, collected_at,
    sandbox: isSandboxOrder(order),
    receiptAccepted,
    receiptFailed,
  }, { headers })
}

function unavailable(error: unknown) {
  console.error('Merchandise order request failed:', error instanceof Error ? error.name : 'unknown error')
  return new Response(null, { status: 503, headers })
}

export async function GET(_request: Request, { params }: Context) {
  try {
    const order = await findOrder((await params).token)
    return order ? await orderResponse(order) : new Response(null, { status: 404, headers })
  } catch (error) {
    return unavailable(error)
  }
}

// Sandbox deployments may not receive webhooks (e.g. localhost or protected previews).
export async function POST(request: Request, { params }: Context) {
  try {
    if (!isMidtransSandbox()) return new Response(null, { status: 403, headers })
    const origin = merchOrigin(request)
    if (request.headers.get('origin') !== origin) return new Response(null, { status: 403, headers })
    const order = await findOrder((await params).token)
    if (!order || !isSandboxOrder(order)) return new Response(null, { status: 404, headers })
    const current = order.payment_status === 'pending' ? await syncPayment(order.id) : order
    if (!current) return new Response(null, { status: 404, headers })
    if (current.payment_status === 'paid' && !current.receipt_sent_at) {
      try {
        const accepted = await sendReceipt(current.id, origin)
        if (accepted) return await orderResponse(current, true)
        return await orderResponse((await findOrder(order.access_token)) ?? current)
      } catch (error) {
        console.error('Sandbox receipt delivery failed:', error instanceof Error ? error.name : 'unknown error')
        return await orderResponse(current, false, true)
      }
    }
    return await orderResponse(current)
  } catch (error) {
    return unavailable(error)
  }
}
