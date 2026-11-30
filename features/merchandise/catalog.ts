export type MerchVariant = {
  key: string
  label: string
  choices: readonly { value: string; label: string }[]
}

type MerchArt = 'shirt' | 'tote' | 'stickers' | 'orbit' | 'supernova'

type CatalogEntry = {
  sku: string
  name: string
  description: string
  unitPrice: number
  art: MerchArt
  // Add the final photo here, e.g. { src: '/merchandise/kaos.webp', alt: '…' }.
  image?: { src: string; alt: string }
}

type Single = CatalogEntry & {
  kind: 'single'
  variants: readonly MerchVariant[]
}

type Bundle = CatalogEntry & {
  kind: 'bundle'
  parts: readonly { sku: string; quantity: number }[]
}

export type CatalogProduct = Single | Bundle

export const catalogIsPlaceholder = true

const singles: readonly Single[] = [
  {
    sku: 'kaos-supernova',
    kind: 'single',
    name: 'Kaos Supernova',
    description: 'Kaos dengan grafis ledakan bintang khas Jumanji.',
    unitPrice: 95000,
    art: 'shirt',
    variants: [
      {
        key: 'ukuran-kaos',
        label: 'Ukuran kaos',
        choices: ['S', 'M', 'L', 'XL'].map((size) => ({ value: size, label: size })),
      },
    ],
  },
  {
    sku: 'tote-orbit',
    kind: 'single',
    name: 'Totebag Orbit',
    description: 'Tas jinjing bermotif orbit untuk buku, catatan, dan bekal.',
    unitPrice: 45000,
    art: 'tote',
    variants: [
      {
        key: 'warna-tote',
        label: 'Warna totebag',
        choices: [
          { value: 'lilac', label: 'Lilac' },
          { value: 'hitam', label: 'Hitam' },
        ],
      },
    ],
  },
  {
    sku: 'stiker-rasi',
    kind: 'single',
    name: 'Set Stiker Rasi',
    description: 'Satu lembar stiker bertema antariksa untuk menghias barang favoritmu.',
    unitPrice: 15000,
    art: 'stickers',
    variants: [],
  },
]

const bundles: readonly Bundle[] = [
  {
    sku: 'paket-orbit',
    kind: 'bundle',
    name: 'Paket Orbit',
    description: 'Totebag dan stiker dalam satu paket.',
    unitPrice: 52000,
    art: 'orbit',
    parts: [
      { sku: 'tote-orbit', quantity: 1 },
      { sku: 'stiker-rasi', quantity: 1 },
    ],
  },
  {
    sku: 'paket-supernova',
    kind: 'bundle',
    name: 'Paket Supernova',
    description: 'Ketiga produk dari koleksi ini dalam satu paket.',
    unitPrice: 135000,
    art: 'supernova',
    parts: [
      { sku: 'kaos-supernova', quantity: 1 },
      { sku: 'tote-orbit', quantity: 1 },
      { sku: 'stiker-rasi', quantity: 1 },
    ],
  },
]

export const catalog: readonly CatalogProduct[] = [...singles, ...bundles]

const singlesBySku = new Map(singles.map((product) => [product.sku, product]))
const catalogBySku = new Map(catalog.map((product) => [product.sku, product]))

function getPart(sku: string) {
  const product = singlesBySku.get(sku)
  if (!product) throw new Error('Isi paket tidak tersedia di katalog.')
  return product
}

export function getProductVariants(product: CatalogProduct): readonly MerchVariant[] {
  return product.kind === 'single'
    ? product.variants
    : product.parts.flatMap(({ sku }) => getPart(sku).variants)
}

export function getProductContents(product: CatalogProduct): string[] {
  return product.kind === 'bundle'
    ? product.parts.map(({ sku, quantity }) => `${quantity} × ${getPart(sku).name}`)
    : []
}

export type CartLine = { sku: string; quantity: number; variants: Record<string, string> }

export type OrderItem = {
  sku: string
  name: string
  quantity: number
  unitPrice: number
  options: string[]
  contents: string[]
}

export const maxCartLines = 25
export const maxLineQuantity = 20

function isRecord(value: unknown): value is Record<string, unknown> {
  if (value === null || typeof value !== 'object') return false
  const prototype = Object.getPrototypeOf(value)
  return prototype === Object.prototype || prototype === null
}

export function priceCart(lines: unknown): { items: OrderItem[]; total: number } {
  if (!Array.isArray(lines) || lines.length === 0) throw new Error('Keranjang masih kosong.')
  if (lines.length > maxCartLines) {
    throw new Error(`Keranjang maksimal berisi ${maxCartLines} baris produk.`)
  }

  const items = new Map<string, OrderItem>()
  let total = 0

  for (const line of lines) {
    if (!isRecord(line)) throw new Error('Format produk di keranjang tidak valid.')
    const { sku, quantity, variants } = line
    const product = typeof sku === 'string' ? catalogBySku.get(sku) : undefined
    if (!product) throw new Error('Produk tidak ditemukan di katalog.')
    if (
      typeof quantity !== 'number' ||
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > maxLineQuantity
    ) {
      throw new Error(`Jumlah ${product.name} harus antara 1 dan ${maxLineQuantity}.`)
    }

    const specs = getProductVariants(product)
    if (!isRecord(variants) || Object.keys(variants).length !== specs.length) {
      throw new Error(`Pilihan varian ${product.name} tidak lengkap atau tidak valid.`)
    }

    const selected = specs.map(({ key, label, choices }) => {
      const value = Object.hasOwn(variants, key) ? variants[key] : undefined
      const choice = choices.find((entry) => entry.value === value)
      if (!choice) throw new Error(`Pilih ${label.toLowerCase()} yang valid untuk ${product.name}.`)
      return choice
    })

    const key = JSON.stringify([product.sku, ...selected.map(({ value }) => value)])
    const previous = items.get(key)
    if (previous) {
      if (previous.quantity + quantity > maxLineQuantity) {
        throw new Error(`Jumlah ${product.name} untuk pilihan yang sama maksimal ${maxLineQuantity}.`)
      }
      previous.quantity += quantity
    } else {
      items.set(key, {
        sku: product.sku,
        name: product.name,
        quantity,
        unitPrice: product.unitPrice,
        options: selected.map(({ label }, index) => `${specs[index].label}: ${label}`),
        contents: getProductContents(product),
      })
    }
    total += product.unitPrice * quantity
  }

  return { items: [...items.values()], total }
}

const idr = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 })

export function formatIDR(amount: number): string {
  return `Rp${idr.format(amount)}`
}
