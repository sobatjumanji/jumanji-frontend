import { randomBytes, randomInt } from 'node:crypto'
import type { OrderItem } from '../catalog'
import { merchDb } from './db'
import { getMidtransStatus } from './midtrans'

export type Order = {
  id: string
  access_token: string
  buyer_name: string
  buyer_email: string
  items: OrderItem[]
  total: number
  payment_status: 'pending' | 'paid' | 'expired' | 'failed'
  payment_qr_url: string | null
  midtrans_transaction_id: string | null
  pickup_code: string | null
  created_at: Date
  paid_at: Date | null
  ready_at: Date | null
  collected_at: Date | null
  receipt_sent_at: Date | null
}

export async function createOrder(name: string, email: string, items: OrderItem[], total: number) {
  const sql = merchDb()
  const [order] = await sql<Order[]>`
    INSERT INTO merchandise.merch_orders (id, access_token, buyer_name, buyer_email, items, total)
    VALUES (${`JM-${randomBytes(16).toString('hex')}`}, ${randomBytes(32).toString('base64url')},
      ${name}, ${email}, ${sql.json(items)}, ${total})
    RETURNING *
  `
  return order
}

export async function findOrder(token: string) {
  if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return undefined
  const sql = merchDb()
  const [order] = await sql<Order[]>`SELECT * FROM merchandise.merch_orders WHERE access_token = ${token}`
  return order
}

function pickupCode() {
  const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
  return Array.from({ length: 8 }, () => alphabet[randomInt(alphabet.length)]).join('')
}

export async function syncPayment(id: string) {
  const sql = merchDb()
  const [order] = await sql<Order[]>`SELECT * FROM merchandise.merch_orders WHERE id = ${id}`
  if (!order || order.payment_status === 'paid') return order

  // A notification triggers a lookup; its claimed transaction state is never trusted.
  const status = await getMidtransStatus(id)
  if (status.order_id !== id || status.payment_type !== 'qris' || status.currency !== 'IDR' ||
      !/^\d{1,12}(?:\.\d{2})?$/.test(status.gross_amount ?? '') ||
      Number(status.gross_amount) !== order.total || !status.transaction_id ||
      (order.midtrans_transaction_id && status.transaction_id !== order.midtrans_transaction_id)) {
    throw new Error('Midtrans status does not match the order')
  }
  const transactionId = status.transaction_id
  if (status.transaction_status === 'settlement' &&
      (!status.fraud_status || status.fraud_status === 'accept')) {
    for (let attempt = 0; attempt < 5; attempt++) {
      try {
        const [paid] = await sql<Order[]>`
          UPDATE merchandise.merch_orders SET payment_status = 'paid', paid_at = now(), pickup_code = ${pickupCode()},
            midtrans_transaction_id = ${transactionId}
          WHERE id = ${id} AND payment_status <> 'paid'
          RETURNING *
        `
        if (paid) return paid
        const [current] = await sql<Order[]>`SELECT * FROM merchandise.merch_orders WHERE id = ${id}`
        return current
      } catch (error) {
        if (!(error instanceof Error && 'constraint_name' in error &&
            error.constraint_name === 'merch_orders_pickup_code_key')) throw error
      }
    }
    throw new Error('Could not allocate pickup code')
  }
  if (status.transaction_status === 'expire' || status.transaction_status === 'deny' ||
      status.transaction_status === 'cancel') {
    const [updated] = await sql<Order[]>`
      UPDATE merchandise.merch_orders SET payment_status = ${status.transaction_status === 'expire' ? 'expired' : 'failed'}
      WHERE id = ${id} AND payment_status = 'pending' RETURNING *
    `
    if (updated) return updated
    const [current] = await sql<Order[]>`SELECT * FROM merchandise.merch_orders WHERE id = ${id}`
    return current
  }
  return order
}
