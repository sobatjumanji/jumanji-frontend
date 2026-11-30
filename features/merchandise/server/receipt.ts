import QRCode from 'qrcode'
import { merchOrigin, orderPath, receiptSender } from './config'
import { merchDb } from './db'
import type { Order } from './orders'

const idr = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 })
const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (char) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char] ?? char
))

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
    const lines = order.items.map((item) => `${item.quantity} × ${item.name}${item.options.length ? ` (${item.options.join(', ')})` : ''}${item.contents.length ? ` — ${item.contents.join(', ')}` : ''} — ${idr.format(item.quantity * item.unitPrice)}`)
    const intro = `Halo ${order.buyer_name}, pembayaran QRIS untuk pesanan merchandise Jumanji ${order.id} sudah diterima.`
    const pickup = 'Saat pengambilan, tunjukkan QR ini kepada panitia. Jika gambar tidak tampil, sebutkan kode pengambilan.'
    const help = 'Jika ada kendala dengan pesanan, hubungi panitia Jumanji.'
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
        TextPart: [intro, ...lines, `Total: ${idr.format(order.total)}`, pickup, `Kode: ${order.pickup_code}`, `Detail dan lacak pesanan: ${url}`, help].join('\n\n'),
        HTMLPart: `<h1>Pembayaran berhasil</h1><p>${escapeHtml(intro)}</p><ul>${lines.map((line) => `<li>${escapeHtml(line)}</li>`).join('')}</ul><p><strong>Total: ${escapeHtml(idr.format(order.total))}</strong></p><p>${pickup}</p><p><img src="cid:pickup.png" width="256" height="256" alt="QR pengambilan ${order.pickup_code}"><br>Kode: <strong>${order.pickup_code}</strong></p><p><a href="${escapeHtml(url)}">Lihat detail dan lacak pesanan</a></p><p>${help}</p>`,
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
