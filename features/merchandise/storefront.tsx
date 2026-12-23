'use client'

import { useRouter } from 'next/navigation'
import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowRight, Minus, Plus } from '@/components/ui/icons'
import { cn } from '@/lib/utils'
import { site } from '@/lib/site'
import {
  catalog,
  formatIDR,
  getProductVariants,
  maxLineQuantity,
  priceCart,
  type CartLine,
  type CatalogProduct,
} from './catalog'
import { ProductPhotos } from './product-photos'
import styles from './storefront.module.css'

function ProductCard({
  product,
  disabled,
  onAdd,
}: {
  product: CatalogProduct
  disabled: boolean
  onAdd: (line: CartLine, name: string) => void
}) {
  const variants = getProductVariants(product)

  function addProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    const selected = Object.fromEntries(variants.map(({ key }) => [key, String(form.get(key))]))
    onAdd({ sku: product.sku, quantity: 1, variants: selected }, product.name)
  }

  return (
    <li className={`paper-sm ${styles.product}`}>
      <ProductPhotos
        name={product.name}
        image={product.image}
        alternateImage={product.alternateImage}
        eager={product.category === 'pin'}
      />
      <form onSubmit={addProduct} className={styles.productBody}>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="label label--pearl">
            {product.category === 'pin' ? 'Pin' : 'Cermin saku'}
          </span>
          <span className={styles.price}>{formatIDR(product.unitPrice)}</span>
        </div>
        <h3 className="mt-3 font-display text-xl leading-tight font-extrabold text-ink">{product.name}</h3>
        <p className="mt-1 text-sm leading-relaxed font-medium text-muted">{product.description}</p>
        <div className={styles.productActions}>
          {variants.length > 0 && (
            <div className={styles.options}>
              {variants.map(({ key, label, choices }) => (
                <label key={key} className={styles.field}>
                  {label}
                  <select name={key} defaultValue="" required disabled={disabled} className={styles.control}>
                    <option value="" disabled>Pilih</option>
                    {choices.map((choice) => <option key={choice.value} value={choice.value}>{choice.label}</option>)}
                  </select>
                </label>
              ))}
            </div>
          )}
          <button type="submit" className="btn btn-paper w-full" disabled={disabled} aria-label={`Tambah ${product.name} ke keranjang`}>
            <Plus className="h-4 w-4" /> Tambah ke keranjang
          </button>
        </div>
      </form>
    </li>
  )
}

const emptyCart = { items: [], total: 0 }
const categories = [
  { kind: 'all', label: 'Semua' },
  { kind: 'pin', label: 'Pin' },
  { kind: 'cermin', label: 'Cermin saku' },
] as const

type CartToast = { id: number; message: string; error?: boolean }

function Toast({ toast, onExpire }: { toast: CartToast; onExpire: (id: number) => void }) {
  useEffect(() => {
    const timeout = window.setTimeout(() => onExpire(toast.id), 2800)
    return () => window.clearTimeout(timeout)
  }, [toast.id, onExpire])

  return (
    <div className={styles.toast} data-error={toast.error || undefined}>
      <span className={styles.toastIcon} aria-hidden="true">{toast.error ? '!' : '✓'}</span>
      <span>{toast.message}</span>
    </div>
  )
}

function lineKey(line: CartLine) {
  return JSON.stringify([line.sku, Object.entries(line.variants).sort()])
}

export function Storefront({ checkoutEnabled }: { checkoutEnabled: boolean }) {
  const router = useRouter()
  const [lines, setLines] = useState<CartLine[]>([])
  const [category, setCategory] = useState<'all' | CatalogProduct['category']>('all')
  const [toasts, setToasts] = useState<CartToast[]>([])
  const toastId = useRef(0)
  const mobileCart = useRef<HTMLDialogElement>(null)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [checkoutError, setCheckoutError] = useState('')
  const [pending, setPending] = useState(false)
  const submitting = useRef(false)
  const { items, total } = lines.length ? priceCart(lines) : emptyCart
  const cartCount = items.reduce((count, item) => count + item.quantity, 0)

  const expireToast = useCallback((id: number) => {
    setToasts((active) => active.filter((toast) => toast.id !== id))
  }, [])

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 960px)')
    function closeOnDesktop() {
      if (desktop.matches) mobileCart.current?.close()
    }
    desktop.addEventListener('change', closeOnDesktop)
    return () => desktop.removeEventListener('change', closeOnDesktop)
  }, [])

  function notify(message: string, error = false) {
    const toast = { id: ++toastId.current, message, error }
    setToasts((active) => [...active.slice(-3), toast])
  }

  function setCart(next: CartLine[], message?: string) {
    try {
      if (next.length) priceCart(next)
      setLines(next)
      if (message) notify(message)
    } catch (error) {
      notify(error instanceof Error ? error.message : 'Keranjang tidak dapat diperbarui.', true)
    }
  }

  function addLine(line: CartLine, name: string) {
    const index = lines.findIndex((existing) => lineKey(existing) === lineKey(line))
    const next = index < 0
      ? [...lines, line]
      : lines.map((existing, i) => i === index ? { ...existing, quantity: existing.quantity + 1 } : existing)
    setCart(next, `${name} ditambahkan ke keranjang.`)
  }

  function changeQuantity(index: number, delta: number) {
    const quantity = lines[index].quantity + delta
    const next = quantity === 0
      ? lines.filter((_, i) => i !== index)
      : lines.map((line, i) => i === index ? { ...line, quantity } : line)
    setCart(next)
  }

  async function checkout(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!checkoutEnabled || !lines.length || submitting.current) return
    const form = new FormData(event.currentTarget)
    const name = String(form.get('name')).trim()
    const email = String(form.get('email')).trim()
    setCheckoutError('')
    if (!name || !email) {
      setCheckoutError('Isi nama dan alamat email sebelum melanjutkan.')
      return
    }

    submitting.current = true
    setPending(true)
    try {
      const response = await fetch('/api/merchandise/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, lines }),
      })
      const data = await response.json().catch(() => null)
      if (!response.ok) {
        throw new Error(typeof data?.error === 'string' ? data.error : 'Pesanan belum bisa dibuat. Coba lagi.')
      }
      const target = typeof data?.url === 'string' ? new URL(data.url, window.location.origin) : null
      if (!target || target.origin !== window.location.origin || !['http:', 'https:'].includes(target.protocol)) {
        throw new Error('Tautan pesanan tidak tersedia.')
      }
      mobileCart.current?.close()
      setLines([])
      submitting.current = false
      setPending(false)
      router.push(target.href)
    } catch (error) {
      setCheckoutError(error instanceof TypeError
        ? 'Tidak dapat menghubungi layanan pesanan. Coba lagi.'
        : error instanceof Error ? error.message : 'Pesanan belum bisa dibuat. Coba lagi.')
      submitting.current = false
      setPending(false)
    }
  }

  function cartContent(prefix: string) {
    return <>
        <h2 id={`${prefix}-heading`} className={styles.heading}>Keranjang</h2>
        {!items.length ? (
          <p className={styles.empty}>Keranjang masih kosong. Pilih pin atau cermin saku dari katalog.</p>
        ) : (
          <ul className={styles.cartItems}>
            {items.map((item, index) => (
              <li key={lineKey(lines[index])}>
                <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                  <h3 className="font-display text-base font-extrabold">{item.name}</h3>
                  <strong className="text-sm tabular-nums">{formatIDR(item.unitPrice * item.quantity)}</strong>
                </div>
                {item.options.length > 0 && <p className={styles.itemDetail}>{item.options.join(' · ')}</p>}
                {item.contents.length > 0 && <p className={styles.itemDetail}>Per paket: {item.contents.join(', ')}</p>}
                <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
                  <div className={styles.stepper} role="group" aria-label={`Jumlah ${item.name}${item.options.length ? `, ${item.options.join(', ')}` : ''}`}>
                    <button type="button" aria-label={`Kurangi jumlah ${item.name}`} disabled={pending} onClick={() => changeQuantity(index, -1)}>
                      <Minus className="h-4 w-4" />
                    </button>
                    <span>{item.quantity}</span>
                    <button type="button" aria-label={`Tambah jumlah ${item.name}`} disabled={pending || item.quantity >= maxLineQuantity} onClick={() => changeQuantity(index, 1)}>
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                  <span className={styles.itemDetail}>{formatIDR(item.unitPrice)} / produk</span>
                </div>
              </li>
            ))}
          </ul>
        )}
        <div className={styles.total}>
          <span>Total</span>
          <strong>{formatIDR(total)}</strong>
        </div>

        <form onSubmit={checkout} aria-busy={pending} className={styles.checkout}>
          <h3 className="font-display text-lg font-extrabold">Data pemesan</h3>
          <p className={styles.checkoutNotice}>
            <strong>Pre-order, ambil di {site.school}.</strong> Stok sedang disiapkan.
            Jadwal pengambilan akan dikonfirmasi oleh panitia. Tanpa ongkos kirim.
          </p>
          {!checkoutEnabled && (
            <p id={`${prefix}-checkout-status`} className={styles.checkoutNotice}>
              <strong>Pemesanan belum dibuka.</strong> Kamu bisa mencoba keranjang, tetapi pesanan belum bisa dibuat.
            </p>
          )}
          <fieldset disabled={!checkoutEnabled || pending} className={styles.checkoutFields} aria-describedby={!checkoutEnabled ? `${prefix}-checkout-status` : undefined}>
            <label className={styles.field}>
              Nama lengkap
              <input className={styles.control} name="name" value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" maxLength={80} required />
            </label>
            <label className={styles.field}>
              Alamat email
              <input className={styles.control} name="email" value={email} onChange={(event) => setEmail(event.target.value)} type="email" autoComplete="email" maxLength={254} required />
            </label>
            <button type="submit" disabled={!lines.length} className="btn btn-violet w-full">
              {pending ? 'Membuat pesanan…' : 'Lanjut ke QRIS'}
              <ArrowRight className="h-4 w-4" />
            </button>
          </fieldset>
          {checkoutError && <p role="alert" className={styles.error}>{checkoutError}</p>}
        </form>
    </>
  }

  return (
    <div className={styles.storefront}>
      <section id="katalog-merch" aria-labelledby="catalog-heading">
        <h2 id="catalog-heading" className={styles.heading}>Katalog merchandise</h2>
        <p className={styles.catalogNotice}>
          Pilih desain favoritmu. Semua produk dijual satuan.
        </p>
        <div className={styles.filters} role="group" aria-label="Jenis produk">
          {categories.map(({ kind, label }) => (
            <button key={kind} type="button" className="chip" data-active={category === kind}
              aria-pressed={category === kind} aria-controls="merch-products"
              onClick={() => setCategory(kind)}>
              {label}
            </button>
          ))}
        </div>
        <ul id="merch-products" className={styles.productGrid}>
          {catalog.filter((product) => category === 'all' || product.category === category).map((product) => (
            <ProductCard key={product.sku} product={product} disabled={pending} onAdd={addLine} />
          ))}
        </ul>
      </section>

      <section aria-labelledby="desktop-cart-heading" className={styles.desktopCart}>
        <div className={cn('paper', styles.cart)}>{cartContent('desktop-cart')}</div>
      </section>

      {cartCount > 0 && (
        <div className={styles.mobileBar}>
          <div className={styles.mobileSummary}>
            <p>{cartCount} item</p>
            <p className={styles.mobileTotal}><strong>{formatIDR(total)}</strong></p>
          </div>
          <button type="button" className="btn btn-violet" aria-haspopup="dialog"
            onClick={() => mobileCart.current?.showModal()}>
            Lanjut ke pemesanan <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
      <dialog ref={mobileCart} className={cn('paper', styles.cart, styles.mobileCart)}
        aria-labelledby="mobile-cart-heading">
        <button type="button" className={cn('btn btn-paper', styles.closeCart)}
          onClick={() => mobileCart.current?.close()} autoFocus>Tutup</button>
        {cartContent('mobile-cart')}
      </dialog>

      <div className={styles.toastStack} aria-live="polite" aria-relevant="additions">
        {toasts.map((toast) => <Toast key={toast.id} toast={toast} onExpire={expireToast} />)}
      </div>
    </div>
  )
}
