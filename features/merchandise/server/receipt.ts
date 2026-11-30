import QRCode from 'qrcode'
import { merchOrigin, orderPath, receiptSender } from './config'
import { merchDb } from './db'
import type { Order } from './orders'
import { renderReceipt } from './receipt-template'

export async function sendReceipt(id: string, origin?: string) {
  const sql = merchDb()
  const [order] = await sql<Order[]>`
    UPDATE merchandise.merch_orders SET receipt_claimed_at = now()
    WHERE id = ${id} AND payment_status = 'paid' AND receipt_sent_at IS NULL
      AND (receipt_claimed_at IS NULL OR receipt_claimed_at < now() - interval '5 minutes')
    RETURNING *
  `
  if (!order) return false
  try {
    const { MAILJET_API_KEY, MAILJET_SECRET_KEY } = process.env
    if (!MAILJET_API_KEY || !MAILJET_SECRET_KEY || !order.pickup_code) {
      throw new Error('Receipt delivery is not configured')
    }
    const sender = receiptSender()
    const url = `${origin ?? merchOrigin()}${orderPath(order.access_token)}`
    const qr = await QRCode.toBuffer(order.pickup_code, { width: 256, margin: 4 })
    const receipt = renderReceipt({ ...order, pickup_code: order.pickup_code }, url)
    const response = await fetch('https://api.mailjet.com/v3.1/send', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${Buffer.from(`${MAILJET_API_KEY}:${MAILJET_SECRET_KEY}`).toString('base64')}`,
        'Content-Type': 'application/json',
      },
      redirect: 'error',
      signal: AbortSignal.timeout(10_000),
      body: JSON.stringify({ Messages: [{
        From: { Email: sender, Name: 'Jumanji Merchandise' },
        To: [{ Email: order.buyer_email, Name: order.buyer_name }],
        Subject: 'Pembayaran merchandise Jumanji berhasil',
        TrackOpens: 'disabled',
        TrackClicks: 'disabled',
        ...receipt,
        InlinedAttachments: [{ ContentType: 'image/png', Filename: 'pickup.png', ContentID: 'pickup.png', Base64Content: qr.toString('base64') }],
      }] }),
    })
    const result = await response.json().catch(() => null)
    if (!response.ok || result?.Messages?.[0]?.Status !== 'success') {
      const code: unknown = result?.Messages?.[0]?.Errors?.[0]?.ErrorCode ?? result?.ErrorCode
      console.error('Mailjet rejected merchandise receipt', {
        orderId: id,
        status: response.status,
        code: typeof code === 'string' && /^(?:mj|send)-\d{4}$/.test(code) ? code : undefined,
      })
      throw new Error('Mailjet did not accept receipt')
    }
    await sql`UPDATE merchandise.merch_orders SET receipt_sent_at = now(), receipt_claimed_at = NULL WHERE id = ${id}`
    return true
  } catch (error) {
    await sql`UPDATE merchandise.merch_orders SET receipt_claimed_at = NULL WHERE id = ${id}`
    throw error
  }
}
