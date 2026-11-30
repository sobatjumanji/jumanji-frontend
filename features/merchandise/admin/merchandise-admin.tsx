'use client'

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { adminSearchLimit, type AdminMetrics, type AdminOrder } from './model'
import { PickupScanner } from './pickup-scanner'

const endpoint = '/api/merchandise/admin'
const rupiah = new Intl.NumberFormat('id-ID', {
  style: 'currency', currency: 'IDR', maximumFractionDigits: 0,
})
const dateFormat = new Intl.DateTimeFormat('id-ID', {
  dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta',
})
const date = (value: string) => `${dateFormat.format(new Date(value))} WIB`
const primary = 'btn btn-violet disabled:pointer-events-none disabled:opacity-55'
const secondary = 'btn btn-paper disabled:pointer-events-none disabled:opacity-55'

type SearchResults = { orders: AdminOrder[]; more: boolean }

class RequestError extends Error {
  constructor(readonly status: number, message: string, readonly order?: AdminOrder) {
    super(message)
  }
}

async function request<T>(data?: object, signal?: AbortSignal): Promise<T> {
  const response = await fetch(endpoint, {
    method: data ? 'POST' : 'GET',
    headers: data ? { 'Content-Type': 'application/json' } : undefined,
    body: data ? JSON.stringify(data) : undefined,
    cache: 'no-store',
    credentials: 'same-origin',
    signal,
  })
  const result = await response.json().catch(() => null)
  if (!response.ok || !result) {
    throw new RequestError(response.status, result?.error ?? 'Layanan tidak dapat dihubungi.', result?.order)
  }
  return result as T
}

export function MerchandiseAdmin() {
  const [checking, setChecking] = useState(true)
  const [active, setActive] = useState(false)
  const [metrics, setMetrics] = useState<AdminMetrics | null>(null)
  const [results, setResults] = useState<SearchResults | null>(null)
  const [query, setQuery] = useState('')
  const [busy, setBusy] = useState(false)
  const [scanning, setScanning] = useState(false)
  const [notice, setNotice] = useState<{ text: string; error?: boolean } | null>(null)
  const locked = useRef(false)
  const searchInput = useRef<HTMLInputElement>(null)

  useEffect(() => {
    const controller = new AbortController()
    void request<{ metrics: AdminMetrics }>(undefined, controller.signal).then((data) => {
      if (controller.signal.aborted) return
      setMetrics(data.metrics)
      setActive(true)
    }).catch((error: unknown) => {
      if (!controller.signal.aborted && !(error instanceof RequestError && error.status === 401)) {
        setNotice({ text: 'Status sesi tidak dapat diperiksa. Coba masuk kembali.', error: true })
      }
    }).finally(() => {
      if (!controller.signal.aborted) setChecking(false)
    })
    return () => controller.abort()
  }, [])

  function endSession() {
    setActive(false)
    setMetrics(null)
    setResults(null)
    setQuery('')
    setScanning(false)
  }

  const refreshMetrics = useCallback(async () => {
    const { metrics: next } = await request<{ metrics: AdminMetrics }>()
    setMetrics(next)
  }, [])

  const run = useCallback(async (work: () => Promise<void>, login = false) => {
    if (locked.current) return
    locked.current = true
    setBusy(true)
    setNotice(null)
    try {
      await work()
    } catch (error) {
      if (!login && error instanceof RequestError && error.status === 401) endSession()
      if (error instanceof RequestError && error.order) {
        const updated = error.order
        setResults((prev) => prev && {
          ...prev, orders: prev.orders.map((order) => order.id === updated.id ? updated : order),
        })
      }
      setNotice({
        text: error instanceof RequestError ? error.message : 'Tidak dapat terhubung. Coba lagi.',
        error: true,
      })
    } finally {
      locked.current = false
      setBusy(false)
    }
  }, [])

  function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = event.currentTarget
    const password = new FormData(form).get('password')
    void run(async () => {
      try {
        await request({ action: 'login', password })
        setActive(true)
        await refreshMetrics()
      } finally {
        form.reset()
      }
    }, true)
  }

  const search = useCallback((value: string, exactCode = false) => {
    if (locked.current) return
    setScanning(false)
    setResults(null)
    void run(async () => {
      const trimmed = value.trim()
      if (trimmed.length < (exactCode ? 1 : 2) || trimmed.length > 254) {
        throw new RequestError(400, exactCode ? 'QR tidak valid.' : 'Isi pencarian dengan 2–254 karakter.')
      }
      if (exactCode) setQuery(trimmed)
      setResults(await request<SearchResults>({ action: 'search', query: trimmed, exactCode }))
    })
  }, [run])

  const scan = useCallback((code: string) => search(code, true), [search])

  function update(action: 'ready' | 'collect', order: AdminOrder) {
    if (action === 'collect' && !window.confirm(
      'Pastikan kode dan isi pesanan cocok. Tandai sebagai sudah diambil? Tindakan ini tidak bisa dibatalkan.',
    )) return
    void run(async () => {
      const { order: saved } = await request<{ order: AdminOrder }>({ action, id: order.id })
      setResults((prev) => prev && {
        ...prev, orders: prev.orders.map((item) => item.id === saved.id ? saved : item),
      })
      setNotice({ text: action === 'ready' ? 'Pesanan ditandai siap diambil.' : 'Pengambilan berhasil dicatat.' })
      try {
        await refreshMetrics()
      } catch (error) {
        if (error instanceof RequestError && error.status === 401) throw error
        setMetrics(null)
      }
    })
  }

  function logout() {
    setScanning(false)
    void run(async () => {
      await request({ action: 'logout' })
      endSession()
      setNotice({ text: 'Sesi telah ditutup.' })
    })
  }

  return (
    <div data-merchandise-admin className="container-page min-h-dvh space-y-7 py-8 sm:py-12">
      <section className="paper flex flex-wrap items-start justify-between gap-6 p-5 sm:p-8">
        <div className="min-w-0">
          <span className="label label--pearl">✦ Ruang panitia</span>
          <h1 className="mt-4 font-display text-4xl leading-none font-extrabold tracking-[-0.04em] sm:text-6xl">
            Admin <span className="text-violet-deep">merchandise.</span>
          </h1>
          <p className="mt-3 max-w-lg text-sm font-semibold text-muted sm:text-base">
            Pantau penjualan, siapkan pesanan, dan catat pengambilan di stan Jumanji.
          </p>
        </div>
        {active && <button type="button" className={secondary} disabled={busy} onClick={logout}>Keluar</button>}
      </section>

      {checking ? <p role="status" className="font-semibold">Memeriksa sesi…</p> : !active ? (
        <section className="paper max-w-xl p-5 sm:p-8" aria-labelledby="merch-login">
          <h2 id="merch-login" className="font-display text-2xl font-extrabold">Masuk sebagai panitia</h2>
          <form className="mt-4 grid gap-3" method="post" onSubmit={login}>
            <label className="grid gap-2 text-sm font-bold" htmlFor="merch-password">Kata sandi panitia
              <input className="input-paper !px-4" id="merch-password" name="password" type="password"
                maxLength={256} autoComplete="current-password" required />
            </label>
            <button className={`${primary} mt-2 justify-self-start`} disabled={busy}>
              {busy ? 'Memeriksa…' : 'Masuk'}
            </button>
          </form>
        </section>
      ) : (
        <>
          <section className="paper p-5 sm:p-8" aria-labelledby="merch-sales">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-xs font-extrabold tracking-widest text-muted uppercase">Ringkasan</p>
                <h2 id="merch-sales" className="font-display text-3xl font-extrabold">Penjualan</h2>
              </div>
              <button type="button" className={secondary} disabled={busy || scanning}
                onClick={() => void run(refreshMetrics)}>Perbarui ringkasan</button>
            </div>
            {metrics ? <Metrics metrics={metrics} /> : <p className="mt-4 text-sm text-muted">Ringkasan belum tersedia.</p>}
          </section>

          <section className="paper p-5 sm:p-8" aria-labelledby="merch-pickup">
            <p className="text-xs font-extrabold tracking-widest text-muted uppercase">Stan pengambilan</p>
            <h2 id="merch-pickup" className="font-display text-3xl font-extrabold">Cari pesanan</h2>
            <form className="mt-4 flex flex-wrap items-end gap-3" method="post" onSubmit={(event) => {
              event.preventDefault()
              search(query)
            }}>
              <label className="grid w-full max-w-lg gap-2 text-sm font-bold" htmlFor="merch-search">
                Kode pengambilan, nama, atau email
                <input className="input-paper !px-4" id="merch-search" ref={searchInput} value={query}
                  minLength={2} maxLength={254} autoComplete="off" spellCheck={false}
                  autoCapitalize="none" required onChange={(event) => setQuery(event.target.value)} />
              </label>
              <button className={primary} disabled={busy}>Cari</button>
              <button className={secondary} type="button" disabled={busy} aria-expanded={scanning}
                onClick={() => {
                  if (scanning) {
                    setScanning(false)
                    searchInput.current?.focus()
                  } else {
                    setNotice(null)
                    setResults(null)
                    setScanning(true)
                  }
                }}>{scanning ? 'Tutup kamera' : 'Pindai QR'}</button>
              {(results || query) && <button className={secondary} type="button" disabled={busy}
                onClick={() => {
                  setResults(null)
                  setNotice(null)
                  setQuery('')
                  searchInput.current?.focus()
                }}>Bersihkan</button>}
            </form>
            {scanning && <PickupScanner onCode={scan} />}
          </section>
        </>
      )}

      {notice && <p role={notice.error ? 'alert' : 'status'}
        className="paper-sm px-4 py-3 text-sm font-bold">{notice.text}</p>}
      {active && results && (
        <section className="space-y-4" aria-label="Hasil pencarian">
          <p role="status" className="font-extrabold">
            {results.orders.length === 0 ? 'Tidak ada pesanan yang cocok.' : results.more
              ? `Menampilkan ${adminSearchLimit} pesanan. Persempit pencarian untuk menemukan pesanan lainnya.`
              : `${results.orders.length} pesanan ditemukan.`}
          </p>
          {results.orders.map((order) => <OrderCard key={order.id} order={order}
            disabled={busy || scanning} onUpdate={(action) => update(action, order)} />)}
        </section>
      )}
    </div>
  )
}

function Metrics({ metrics }: { metrics: AdminMetrics }) {
  const cards = [
    ['Omzet lunas', rupiah.format(metrics.revenue)], ['Pesanan lunas', metrics.paid],
    ['Menunggu pembayaran', metrics.pending], ['Perlu disiapkan', metrics.packing],
    ['Siap diambil', metrics.ready], ['Sudah diambil', metrics.collected],
  ]
  return (
    <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map(([label, value]) => (
        <div key={label} className="rounded-2xl border-2 border-ink bg-paper-2/75 p-4">
          <dt className="text-sm font-bold text-muted">{label}</dt>
          <dd className="mt-1 font-display text-2xl font-extrabold break-words">{value}</dd>
        </div>
      ))}
    </dl>
  )
}

const paymentLabels = {
  paid: 'Lunas', pending: 'Menunggu pembayaran', expired: 'Pembayaran kedaluwarsa', failed: 'Pembayaran gagal',
}

function OrderCard({ order, disabled, onUpdate }: {
  order: AdminOrder
  disabled: boolean
  onUpdate: (action: 'ready' | 'collect') => void
}) {
  const canUpdate = order.payment_status === 'paid' && !!order.pickup_code && !order.collected_at
  const pickupStatus = order.collected_at ? 'Sudah diambil' : order.ready_at ? 'Siap diambil' : 'Perlu disiapkan'
  const milestones = [
    ['Dipesan', order.created_at], ['Dibayar', order.paid_at],
    ['Siap diambil', order.ready_at], ['Diambil', order.collected_at],
  ] as const

  return (
    <article className="paper space-y-4 p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0">
          <h3 className="font-display text-2xl font-extrabold wrap-anywhere">{order.buyer_name}</h3>
          <p className="text-sm font-medium wrap-anywhere text-muted">{order.buyer_email}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <span className="label label--pearl">{paymentLabels[order.payment_status]}</span>
          {order.payment_status === 'paid' && <span className="label label--violet">{pickupStatus}</span>}
        </div>
      </div>
      {order.pickup_code && <p className="text-sm font-semibold">Kode pengambilan:{' '}
        <strong className="font-mono wrap-anywhere">{order.pickup_code}</strong></p>}
      <ul className="divide-y-2 divide-ink/10 rounded-2xl border-2 border-ink bg-paper-2/75 px-4">
        {order.items.map((item, index) => (
          <li key={`${item.sku}-${index}`} className="py-3">
            <p className="font-extrabold wrap-anywhere">{item.quantity} × {item.name}</p>
            {item.options.length > 0 && <p className="text-sm wrap-anywhere text-muted">Pilihan: {item.options.join(', ')}</p>}
            {item.contents.length > 0 && <p className="text-sm wrap-anywhere text-muted">Isi: {item.contents.join(', ')}</p>}
          </li>
        ))}
      </ul>
      <p className="font-extrabold">Total: {rupiah.format(order.total)}</p>
      <dl className="flex flex-wrap gap-x-6 gap-y-2 text-xs">
        {milestones.map(([label, value]) => (
          <div key={label}>
            <dt className="font-extrabold">{label}</dt>
            <dd className="mt-0.5 text-muted">{value ? <time dateTime={value}>{date(value)}</time> : '—'}</dd>
          </div>
        ))}
      </dl>
      {canUpdate && <div className="flex flex-wrap gap-3 pt-2">
        {!order.ready_at && <button className={secondary} type="button" disabled={disabled}
          onClick={() => onUpdate('ready')}>Tandai siap diambil</button>}
        <button className={primary} type="button" disabled={disabled}
          onClick={() => onUpdate('collect')}>Tandai sudah diambil</button>
      </div>}
    </article>
  )
}
