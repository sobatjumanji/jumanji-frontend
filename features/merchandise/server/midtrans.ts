import { createHash, timingSafeEqual } from 'node:crypto'

export const orderIdPattern = /^JM-[a-f0-9]{32}$/

export type MidtransResult = {
  status_code?: string
  order_id?: string
  transaction_id?: string
  transaction_status?: string
  fraud_status?: string
  gross_amount?: string
  currency?: string
  payment_type?: string
  actions?: { name: string; method: string; url: string }[]
}

export function isMidtransSandbox() {
  return process.env.MIDTRANS_PRODUCTION !== 'true'
}

function config() {
  const key = process.env.MIDTRANS_SERVER_KEY
  if (!key) throw new Error('Midtrans is not configured')
  const hostname = !isMidtransSandbox()
    ? 'api.midtrans.com' : 'api.sandbox.midtrans.com'
  return { key, hostname }
}

async function midtrans(path: string, body?: object): Promise<MidtransResult> {
  const { key, hostname } = config()
  const response = await fetch(`https://${hostname}${path}`, {
    method: body ? 'POST' : 'GET',
    headers: {
      Authorization: `Basic ${Buffer.from(`${key}:`).toString('base64')}`,
      Accept: 'application/json',
      'Content-Type': 'application/json',
    },
    redirect: 'error',
    cache: 'no-store',
    signal: AbortSignal.timeout(10_000),
    body: body ? JSON.stringify(body) : undefined,
  })
  if (!response.ok) throw new Error(`Midtrans HTTP ${response.status}`)
  return response.json()
}

export async function chargeQRIS(order: { id: string; total: number; name: string; email: string }) {
  const charge = await midtrans('/v2/charge', {
    payment_type: 'qris',
    qris: { acquirer: process.env.MIDTRANS_QRIS_ACQUIRER || 'gopay' },
    transaction_details: { order_id: order.id, gross_amount: order.total },
    customer_details: { first_name: order.name, email: order.email },
  })
  if (charge.status_code !== '201' || !charge.transaction_id || !Array.isArray(charge.actions)) {
    throw new Error('Midtrans did not create a QRIS transaction')
  }
  for (const name of ['generate-qr-code-v2', 'generate-qr-code']) {
    const action = charge.actions.find((entry) => entry.name === name && entry.method === 'GET')
    if (action) {
      const url = new URL(action.url)
      if (url.origin === `https://${config().hostname}` && !url.username && !url.password &&
        /^\/v[24]\/qris\/[a-zA-Z0-9-]+\/qr-code$/.test(url.pathname)) {
        return { qrUrl: url.href, transactionId: charge.transaction_id }
      }
    }
  }
  throw new Error('Midtrans returned no usable QRIS image')
}

export function verifyNotification(payload: Record<string, unknown>): payload is Record<string, unknown> & { order_id: string } {
  const { order_id, status_code, gross_amount, signature_key } = payload
  if (typeof order_id !== 'string' || !orderIdPattern.test(order_id) ||
      typeof status_code !== 'string' || !/^\d{3}$/.test(status_code) ||
      typeof gross_amount !== 'string' || !/^\d{1,12}(?:\.\d{2})?$/.test(gross_amount) ||
      typeof signature_key !== 'string' || !/^[a-f0-9]{128}$/i.test(signature_key)) return false
  const expected = createHash('sha512')
    .update(order_id + status_code + gross_amount + config().key).digest()
  return timingSafeEqual(expected, Buffer.from(signature_key, 'hex'))
}

export function getMidtransStatus(id: string) {
  return midtrans(`/v2/${encodeURIComponent(id)}/status`)
}
