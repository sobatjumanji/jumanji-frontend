import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, resolve } from 'node:path'
import ts from 'typescript'

// Isolated fixtures only: no database, payment, or email requests leave this process.
const root = resolve(import.meta.dirname, '..')
const require = createRequire(import.meta.url)
const modules = new Map()
const orders = new Map()
const calls = { charge: 0, status: 0, email: 0 }
let paymentStatus = 'pending'
const transactionId = 'test-transaction-1'
const qrUrl = 'https://api.sandbox.midtrans.com/v2/qris/test-transaction-1/qr-code'

Object.assign(process.env, {
  NODE_ENV: 'development',
  MERCH_CHECKOUT_ENABLED: 'true',
  MERCH_ORIGIN: 'http://localhost:3027',
  MIDTRANS_PRODUCTION: 'false',
  MIDTRANS_SERVER_KEY: 'local-fixture-only',
  MAILJET_API_KEY: 'local-fixture-only',
  MAILJET_SECRET_KEY: 'local-fixture-only',
  MERCH_RECEIPT_FROM: 'merchandise@example.invalid',
})
delete process.env.VERCEL

function sql(strings, ...values) {
  const query = strings.join('?').replace(/\s+/g, ' ').trim()
  if (query.startsWith('INSERT INTO merchandise.merch_orders')) {
    const [id, access_token, buyer_name, buyer_email, items, total] = values
    const order = {
      id, access_token, buyer_name, buyer_email, items, total, payment_status: 'pending',
      payment_qr_url: null, midtrans_transaction_id: null, pickup_code: null,
      created_at: new Date(), paid_at: null, ready_at: null, collected_at: null,
      receipt_sent_at: null, receipt_claimed_at: null,
    }
    orders.set(id, order)
    return Promise.resolve([{ ...order }])
  }
  if (query.startsWith('SELECT * FROM merchandise.merch_orders')) {
    const order = query.includes('access_token')
      ? [...orders.values()].find((entry) => entry.access_token === values[0])
      : orders.get(values[0])
    return Promise.resolve(order ? [{ ...order }] : [])
  }
  if (query.startsWith('UPDATE merchandise.merch_orders SET payment_qr_url')) {
    const order = orders.get(values[2])
    Object.assign(order, { payment_qr_url: values[0], midtrans_transaction_id: values[1] })
    return Promise.resolve([])
  }
  if (query.startsWith("UPDATE merchandise.merch_orders SET payment_status = 'paid'")) {
    const order = orders.get(values[2])
    if (order.payment_status === 'paid') return Promise.resolve([])
    Object.assign(order, {
      payment_status: 'paid', paid_at: new Date(), pickup_code: values[0],
      midtrans_transaction_id: values[1],
    })
    return Promise.resolve([{ ...order }])
  }
  if (query.startsWith('UPDATE merchandise.merch_orders SET receipt_claimed_at = now()')) {
    const order = orders.get(values[0])
    if (!order || order.payment_status !== 'paid' || order.receipt_sent_at || order.receipt_claimed_at) {
      return Promise.resolve([])
    }
    order.receipt_claimed_at = new Date()
    return Promise.resolve([{ ...order }])
  }
  if (query.startsWith('UPDATE merchandise.merch_orders SET receipt_sent_at = now()')) {
    Object.assign(orders.get(values[0]), { receipt_sent_at: new Date(), receipt_claimed_at: null })
    return Promise.resolve([])
  }
  throw new Error(`Unexpected fixture query: ${query}`)
}
sql.json = (value) => value

function load(path) {
  const file = resolve(root, path)
  if (modules.has(file)) return modules.get(file).exports
  if (file === resolve(root, 'features/merchandise/server/db.ts')) return { merchDb: () => sql }
  if (file === resolve(root, 'lib/bot-id.ts')) return { isBlockedBot: async () => false }
  const module = { exports: {} }
  modules.set(file, module)
  const result = ts.transpileModule(readFileSync(file, 'utf8'), {
    compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.CommonJS, esModuleInterop: true },
    fileName: file,
  })
  const localRequire = (specifier) => {
    if (specifier.startsWith('@/')) return load(`${specifier.slice(2)}.ts`)
    if (specifier.startsWith('.')) return load(resolve(dirname(file), `${specifier}.ts`))
    return require(specifier)
  }
  new Function('require', 'module', 'exports', result.outputText)(localRequire, module, module.exports)
  return module.exports
}

const originalFetch = globalThis.fetch
globalThis.fetch = async (input, init = {}) => {
  const url = String(input)
  if (url === 'https://api.sandbox.midtrans.com/v2/charge' && init.method === 'POST') {
    calls.charge++
    const body = JSON.parse(init.body)
    assert.equal(body.payment_type, 'qris')
    assert.equal(body.transaction_details.gross_amount, 23000)
    assert.equal(body.customer_details.email, 'buyer@example.invalid')
    return Response.json({
      status_code: '201', transaction_id: transactionId,
      actions: [{ name: 'generate-qr-code', method: 'GET', url: qrUrl }],
    })
  }
  if (/^https:\/\/api\.sandbox\.midtrans\.com\/v2\/JM-[a-f0-9]{32}\/status$/.test(url)) {
    calls.status++
    const id = url.split('/').at(-2)
    return Response.json({
      order_id: id, transaction_id: transactionId, transaction_status: paymentStatus,
      payment_type: 'qris', currency: 'IDR', gross_amount: '23000.00', fraud_status: 'accept',
    })
  }
  if (url === 'https://api.mailjet.com/v3.1/send' && init.method === 'POST') {
    calls.email++
    const message = JSON.parse(init.body).Messages[0]
    assert.equal(message.To[0].Email, 'buyer@example.invalid')
    assert.match(message.TextPart, /MAN 1 Jember/)
    assert.match(message.TextPart, /Pin Orbit/)
    assert.match(message.TextPart, /Cermin OTW ITS/)
    assert.match(message.TextPart, /Tunggu konfirmasi jadwal/)
    assert.equal(message.InlinedAttachments[0].ContentType, 'image/png')
    return Response.json({ Messages: [{ Status: 'success' }] })
  }
  throw new Error(`External network is disabled for this test: ${url}`)
}

try {
  const { catalog, priceCart } = load('features/merchandise/catalog.ts')
  assert.equal(catalog.length, 5)
  assert.ok(catalog.every((product) => product.kind === 'single' && product.image.src))
  assert.equal(priceCart(catalog.map(({ sku }) => ({ sku, quantity: 1, variants: {} }))).total, 54000)
  assert.throws(() => priceCart([]))
  assert.throws(() => priceCart([{ sku: 'paket-orbit', quantity: 1, variants: {} }]))
  assert.throws(() => priceCart([{ sku: 'pin-orbit', quantity: 0, variants: {} }]))
  assert.throws(() => priceCart([{ sku: 'pin-orbit', quantity: 21, variants: {} }]))
  const merged = priceCart([
    { sku: 'pin-orbit', quantity: 1, variants: {} },
    { sku: 'pin-orbit', quantity: 2, variants: {} },
  ])
  assert.equal(merged.items.length, 1)
  assert.equal(merged.items[0].quantity, 3)
  assert.equal(merged.total, 24000)

  const checkout = load('app/api/merchandise/orders/route.ts')
  const orderRoute = load('app/api/merchandise/orders/[token]/route.ts')
  const notifications = load('app/api/merchandise/midtrans/route.ts')
  const body = {
    name: 'Pembeli Uji', email: 'buyer@example.invalid',
    lines: [
      { sku: 'pin-orbit', quantity: 1, variants: {} },
      { sku: 'cermin-otw-its', quantity: 1, variants: {} },
    ],
  }
  const request = (value, origin = process.env.MERCH_ORIGIN) => new Request(`${origin}/api/merchandise/orders`, {
    method: 'POST', headers: { Origin: origin, 'Content-Type': 'application/json' }, body: JSON.stringify(value),
  })
  process.env.MERCH_CHECKOUT_ENABLED = 'false'
  assert.equal((await checkout.POST(request(body))).status, 503)
  process.env.MERCH_CHECKOUT_ENABLED = 'true'
  assert.equal((await checkout.POST(request(body, 'https://example.invalid'))).status, 403)
  assert.equal((await checkout.POST(request({ ...body, email: '' }))).status, 400)
  const created = await checkout.POST(request(body))
  assert.equal(created.status, 201)
  assert.match(created.headers.get('cache-control'), /no-store/)
  const { url } = await created.json()
  const token = url.split('/').at(-1)
  assert.match(token, /^[A-Za-z0-9_-]{43}$/)
  assert.equal(calls.charge, 1)
  const context = { params: Promise.resolve({ token }) }
  const pendingResponse = await orderRoute.GET(new Request(`http://localhost:3027${url}`), context)
  assert.equal(pendingResponse.status, 200)
  assert.match(pendingResponse.headers.get('cache-control'), /private, no-store/)
  const pending = await pendingResponse.json()
  assert.equal(pending.total, 23000)
  assert.equal(pending.payment_status, 'pending')
  assert.equal(pending.payment_qr_url, qrUrl)
  assert.equal(pending.pickup_code, null)
  assert.equal(pending.sandbox, true)

  paymentStatus = 'settlement'
  const order = [...orders.values()][0]
  const payload = {
    order_id: order.id, status_code: '200', gross_amount: '23000.00',
    signature_key: createHash('sha512').update(`${order.id}20023000.00${process.env.MIDTRANS_SERVER_KEY}`).digest('hex'),
  }
  const notification = () => new Request('http://localhost:3027/api/merchandise/midtrans', {
    method: 'POST', body: JSON.stringify(payload),
  })
  assert.equal((await notifications.POST(notification())).status, 200)
  assert.equal(calls.status, 1)
  assert.equal(calls.email, 1)
  const paid = await (await orderRoute.GET(new Request(`http://localhost:3027${url}`), context)).json()
  assert.equal(paid.payment_status, 'paid')
  assert.equal(paid.payment_qr_url, null)
  assert.match(paid.pickup_code, /^[A-Z2-9]{8}$/)
  assert.match(paid.pickupQr, /^data:image\/png;base64,/)
  assert.equal(paid.receiptAccepted, true)
  assert.equal((await notifications.POST(notification())).status, 200)
  assert.equal(calls.email, 1)
  assert.equal(calls.status, 1)
  process.env.MIDTRANS_PRODUCTION = 'true'
  assert.equal((await orderRoute.POST(new Request(`http://localhost:3027${url}`, { method: 'POST' }), context)).status, 403)

  console.log('Merchandise checks passed: catalog, cart, checkout, pending QRIS, payment confirmation, pickup QR, receipt, duplicate notification.')
  console.log('No real database writes, payments, or emails were made.')
} finally {
  globalThis.fetch = originalFetch
}
