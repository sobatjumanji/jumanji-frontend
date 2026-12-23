'use client'

import Link from 'next/link'
import { useParams } from 'next/navigation'
import { useCallback, useEffect, useRef, useState } from 'react'
import { CollectedMerchArt } from './merch-art'
import type { OrderItem } from './catalog'
import { site } from '@/lib/site'

type Order = {
  id: string
  buyer_name: string
  buyer_email: string
  items: OrderItem[]
  total: number
  payment_status: 'pending' | 'paid' | 'expired' | 'failed'
  payment_qr_url: string | null
  pickup_code: string | null
  pickupQr: string | null
  created_at: string
  paid_at: string | null
  ready_at: string | null
  collected_at: string | null
  sandbox: boolean
  receiptAccepted: boolean
  receiptFailed: boolean
}

const idr = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 })
const time = new Intl.DateTimeFormat('id-ID', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Asia/Jakarta' })
const noPayment = { expired: 'QRIS kedaluwarsa', failed: 'Pembayaran tidak berhasil' }

export function OrderPage() {
  const { token } = useParams<{ token: string }>()
  return <OrderDetails key={token} token={token} />
}

function OrderDetails({ token }: { token: string }) {
  const [order, setOrder] = useState<Order>()
  const [error, setError] = useState('')
  const [checking, setChecking] = useState(false)
  const inFlight = useRef<AbortController | null>(null)
  const pending = order?.payment_status === 'pending'
  const sandbox = order?.sandbox

  const refresh = useCallback(async (reconcile: boolean) => {
    if (inFlight.current) return
    const controller = new AbortController()
    inFlight.current = controller
    const timeout = AbortSignal.timeout(reconcile ? 30_000 : 15_000)
    setChecking(true)
    try {
      const response = await fetch(`/api/merchandise/orders/${encodeURIComponent(token)}`, {
        method: reconcile ? 'POST' : 'GET',
        cache: 'no-store',
        signal: AbortSignal.any([controller.signal, timeout]),
      })
      if (response.status === 404 && !reconcile) {
        setOrder(undefined)
        setError('Pesanan tidak ditemukan. Periksa kembali tautan pesananmu.')
        return
      }
      if (!response.ok) throw new Error('Order request failed')
      setOrder(await response.json())
      setError('')
    } catch {
      if (!controller.signal.aborted) setError('Status pesanan belum bisa dimuat. Coba lagi.')
    } finally {
      if (inFlight.current === controller) {
        inFlight.current = null
        setChecking(false)
      }
    }
  }, [token])

  useEffect(() => {
    void refresh(false)
    return () => {
      inFlight.current?.abort()
      inFlight.current = null
    }
  }, [refresh])

  useEffect(() => {
    if (!pending) return
    const refreshIfVisible = () => {
      if (document.visibilityState === 'visible') void refresh(false)
    }
    const interval = setInterval(refreshIfVisible, 5000)
    document.addEventListener('visibilitychange', refreshIfVisible)
    return () => {
      clearInterval(interval)
      document.removeEventListener('visibilitychange', refreshIfVisible)
    }
  }, [pending, refresh])

  const retryReceipt = sandbox && order?.payment_status === 'paid' && !order.receiptAccepted
  const refreshButton = <button type="button" className="btn btn-paper" disabled={checking}
    onClick={() => void refresh(!!sandbox && (pending || !!retryReceipt))}>
    {checking ? 'Memeriksa…' : retryReceipt ? 'Coba kirim tanda terima' : 'Perbarui status'}
  </button>

  if (!order) return <div className="paper p-6">
    {error ? <><p role="alert" className="mb-4">{error}</p>{refreshButton}</>
      : <p role="status">Memuat pesanan…</p>}
  </div>
  const heading = pending ? 'Bayar dengan QRIS' : 'Detail pesanan'
  return <>
    <div className="mb-8">
      <Link href="/merchandise" className="mb-5 inline-block font-extrabold text-violet-deep underline underline-offset-4">← Katalog merchandise</Link>
      <h1 className="mt-3 font-display text-4xl font-black tracking-tight sm:text-6xl">{heading}</h1>
    </div>
    <div className="grid items-start gap-6 md:grid-cols-2">
      <section aria-label="Status dan kode QR" className="paper p-5 sm:p-7">
        <PaymentPanel order={order} />
        <div className="mt-5">
          {error && <p role="alert" className="mb-3 text-sm">{error}</p>}
          {order.payment_status === 'paid' && <p role="status" className="mb-3 text-sm text-ink-soft">
            {order.receiptAccepted ? 'Tanda terima sudah diproses oleh layanan email. Jika belum terlihat, periksa folder spam.'
              : order.receiptFailed ? 'Tanda terima belum berhasil dikirim. Coba lagi; pembayaranmu tetap tercatat.'
              : 'Tanda terima belum terkonfirmasi. QR pengambilan tetap bisa digunakan.'}
          </p>}
          {refreshButton}
        </div>
      </section>
      <section aria-labelledby="ringkasan" className="paper p-5 sm:p-7">
        <h2 id="ringkasan" className="font-display text-2xl font-black">Ringkasan pesanan</h2>
        <dl className="mt-4 space-y-3 text-sm">
          <div><dt className="font-bold">Nomor pesanan</dt><dd className="break-all font-mono text-ink-soft">{order.id}</dd></div>
          <div><dt className="font-bold">Pembeli</dt><dd className="[overflow-wrap:anywhere] text-ink-soft">{order.buyer_name} · {order.buyer_email}</dd></div>
          <div><dt className="font-bold">Metode pembayaran</dt><dd className="text-ink-soft">QRIS via Midtrans</dd></div>
          <div><dt className="font-bold">Pengambilan</dt><dd className="text-ink-soft">Pre-order, ambil di {site.school}. Jadwal dikonfirmasi oleh panitia.</dd></div>
        </dl>
        <ul className="mt-4 divide-y divide-ink/15 border-y border-ink/15">
          {order.items.map((item, index) => <li key={`${item.sku}-${index}`} className="flex flex-wrap justify-between gap-x-3 gap-y-1 py-3">
            <div><p className="font-bold">{item.quantity} × {item.name}</p>
              {item.options.length > 0 && <p className="text-sm text-ink-soft">{item.options.join(' · ')}</p>}
              {item.contents.length > 0 && <p className="text-sm text-ink-soft">{item.contents.join(', ')}</p>}
            </div>
            <p className="font-bold">{idr.format(item.quantity * item.unitPrice)}</p>
          </li>)}
        </ul>
        <p className="mt-4 flex flex-wrap justify-between gap-2 font-display text-2xl font-black"><span>Total</span><span>{idr.format(order.total)}</span></p>
      </section>
      <section aria-labelledby="lacak" className="paper p-5 sm:p-7 md:col-span-2">
        <h2 id="lacak" className="font-display text-2xl font-black">Lacak pesanan</h2>
        <Timeline order={order} />
        <p className="mt-5 text-sm text-ink-soft">Ada kendala dengan pesanan? Hubungi panitia Jumanji dan siapkan nomor pesananmu.</p>
      </section>
    </div>
  </>
}

function PaymentPanel({ order }: { order: Order }) {
  if (order.payment_status === 'pending') return <>
    <div aria-live="polite"><span className="label label--pearl">Menunggu pembayaran</span></div>
    <p className="mt-4 font-display text-3xl font-black">{idr.format(order.total)}</p>
    {order.payment_qr_url ? <>
      {/* Midtrans supplies the transaction-specific QRIS artwork and border. */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={order.payment_qr_url} alt="QRIS untuk pembayaran pesanan ini" referrerPolicy="no-referrer"
        width={288} height={288} className="mx-auto my-4 block h-auto max-h-96 w-auto max-w-full rounded-xl bg-white" />
      {order.sandbox ? <div className="space-y-3 text-sm leading-relaxed text-ink-soft">
        <p className="font-bold">Sandbox — jangan bayar dengan aplikasi bank atau dompet digital.</p>
        <p>Salin URL gambar QRIS di bawah, tempel di simulator, lalu pilih <strong>Scan QR</strong> dan selesaikan simulasi pembayaran. Kembali ke sini dan pilih <strong>Perbarui status</strong>.</p>
        <input aria-label="URL gambar QRIS sandbox" className="input-paper w-full" readOnly
          value={order.payment_qr_url} onFocus={(event) => event.currentTarget.select()} />
        <a className="btn btn-paper" href="https://simulator.sandbox.midtrans.com/v2/qris/index"
          target="_blank" rel="noopener noreferrer">Buka simulator QRIS Midtrans</a>
      </div> : <p className="text-sm leading-relaxed text-ink-soft">Pindai dengan aplikasi bank atau dompet digital yang mendukung QRIS. Jika memakai satu perangkat, simpan gambar QR lalu pilih dari galeri di aplikasi pembayaran jika tersedia.</p>}
    </> : <p className="mt-3 text-sm text-ink-soft">Kode QRIS belum tersedia. Coba perbarui status atau hubungi panitia Jumanji.</p>}
    <p className="mt-3 text-sm font-bold">Status diperbarui otomatis setelah pembayaran dikonfirmasi.</p>
  </>
  if (order.payment_status !== 'paid') return <>
    <span className="label label--pearl">{noPayment[order.payment_status]}</span>
    <p className="mt-4 text-sm text-ink-soft">Jika saldo sudah terpotong, hubungi panitia Jumanji sebelum mencoba membayar lagi.</p>
  </>
  const qr = order.pickupQr
  return <>
    <div aria-live="polite"><span className="label label--violet">Pembayaran berhasil</span></div>
    {qr ? <>
      <h2 className="mt-4 font-display text-2xl font-black">QR pengambilan</h2>
      <p className="mt-2 text-sm text-ink-soft">
        {order.ready_at
          ? `Pesanan siap diambil di ${site.school}. Tunjukkan QR ini kepada panitia saat pengambilan.`
          : `Pesanan sedang disiapkan. Tunggu konfirmasi jadwal dari panitia sebelum mengambil di ${site.school}.`}
        {' '}Ini bukan kode pembayaran.
      </p>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={qr} alt="QR untuk pengambilan merchandise" width={224} height={224} className="mx-auto my-4 h-auto w-56 max-w-full rounded-xl bg-white" />
      <p className="text-center font-mono text-xl font-black tracking-widest">{order.pickup_code}</p>
      <p className="mt-2 text-center text-sm text-ink-soft">Simpan tautan ini untuk melacak pesananmu. Jangan bagikan QR atau tautan ini ke orang lain.</p>
    </> : <>
      {order.collected_at && <CollectedMerchArt />}
      <p className="mt-4 text-sm text-ink-soft">Pesanan sudah ditandai sebagai diambil.</p>
    </>}
  </>
}

function Timeline({ order }: { order: Order }) {
  const steps = [
    ['Pesanan dibuat', order.created_at],
    ['Pembayaran dikonfirmasi', order.paid_at],
    ['Siap diambil', order.ready_at],
    ['Sudah diambil', order.collected_at],
  ] as const
  return <ol className="mt-5 ml-2 border-l-2 border-violet/30 pl-5">
    {steps.map(([label, date], index) => <li key={label} className="relative pb-4 last:pb-0">
      <span aria-hidden="true" className={`absolute top-1 -left-[27px] h-3 w-3 rounded-full border-2 border-violet ${date ? 'bg-violet' : 'bg-paper-2'}`} />
      <p className="font-bold">{label}</p>
      {date ? <time className="text-sm text-ink-soft" dateTime={date}>{time.format(new Date(date))} WIB</time>
        : <p className="text-sm text-ink-soft">{index === 1 && order.payment_status !== 'pending' && order.payment_status !== 'paid'
          ? noPayment[order.payment_status] : 'Belum tercatat'}</p>}
    </li>)}
  </ol>
}
