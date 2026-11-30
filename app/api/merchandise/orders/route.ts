import { priceCart } from '@/features/merchandise/catalog'
import { checkoutEnabled, merchOrigin, orderPath, receiptSender } from '@/features/merchandise/server/config'
import { merchDb } from '@/features/merchandise/server/db'
import { chargeQRIS } from '@/features/merchandise/server/midtrans'
import { createOrder } from '@/features/merchandise/server/orders'
import { botBlockedMessage, isBlockedBot } from '@/lib/bot-id'

function error(message: string, status: number) {
  return Response.json({ error: message }, { status, headers: { 'Cache-Control': 'no-store' } })
}

export async function POST(request: Request) {
  if (!checkoutEnabled()) {
    return error('Preorder belum dibuka. Nantikan pengumuman dari panitia Jumanji.', 503)
  }
  try {
    if (request.headers.get('origin') !== merchOrigin(request)) return error('Permintaan tidak diizinkan.', 403)
    if (await isBlockedBot()) return error(botBlockedMessage, 403)
    if (!process.env.MIDTRANS_SERVER_KEY || !process.env.MAILJET_API_KEY || !process.env.MAILJET_SECRET_KEY) {
      throw new Error('Checkout configuration is incomplete')
    }
    receiptSender()
    const raw = await request.text()
    if (raw.length > 16_384) return error('Data pesanan terlalu panjang.', 413)
    let body
    try { body = JSON.parse(raw) } catch { return error('Data pesanan tidak valid.', 400) }
    const name = typeof body?.name === 'string' ? body.name.trim() : ''
    const email = typeof body?.email === 'string' ? body.email.trim() : ''
    if (!name || name.length > 80 || /[\u0000-\u001f\u007f]/.test(name) || email.length > 254 ||
        !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)) {
      return error('Masukkan nama dan alamat email yang valid.', 400)
    }
    let cart
    try { cart = priceCart(body?.lines) } catch (err) {
      return error(err instanceof Error ? err.message : 'Keranjang tidak valid.', 400)
    }
    const order = await createOrder(name, email, cart.items, cart.total)
    const sql = merchDb()
    try {
      const { qrUrl, transactionId } = await chargeQRIS({ id: order.id, total: order.total, name, email })
      await sql`UPDATE merchandise.merch_orders SET payment_qr_url = ${qrUrl}, midtrans_transaction_id = ${transactionId}
        WHERE id = ${order.id}`
    } catch (err) {
      await sql`UPDATE merchandise.merch_orders SET payment_status = 'failed' WHERE id = ${order.id} AND payment_status = 'pending'`
      throw err
    }
    return Response.json({ url: orderPath(order.access_token) }, { status: 201, headers: { 'Cache-Control': 'no-store' } })
  } catch (err) {
    console.error('Merchandise checkout failed:', err instanceof Error ? err.name : 'unknown error')
    return error('QRIS belum bisa dibuat. Coba lagi atau hubungi panitia Jumanji.', 502)
  }
}
