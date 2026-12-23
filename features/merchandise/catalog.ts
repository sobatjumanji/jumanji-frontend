export type MerchVariant = {
  key: string
  label: string
  choices: readonly { value: string; label: string }[]
}

type ProductImage = { src: string; alt: string }

export type CatalogProduct = {
  sku: string
  kind: 'single'
  category: 'pin' | 'cermin'
  name: string
  description: string
  unitPrice: number
  image: ProductImage
  alternateImage?: ProductImage
  variants: readonly MerchVariant[]
}

export const catalog: readonly CatalogProduct[] = [
  {
    sku: 'pin-orbit',
    kind: 'single',
    category: 'pin',
    name: 'Pin Orbit',
    description: 'Pin bulat ungu gelap bergambar maskot Jumanji yang mengangkat tangan.',
    unitPrice: 8000,
    image: {
      src: '/merchandise/pin-orbit.webp',
      alt: 'Bagian depan pin bergambar maskot dan bagian belakang dengan peniti logam',
    },
    variants: [],
  },
  {
    sku: 'pin-jumanji',
    kind: 'single',
    category: 'pin',
    name: 'Pin Jumanji 3.0',
    description: 'Pin bulat ungu gelap dengan ilustrasi maskot dan tulisan Jumanji 3.0.',
    unitPrice: 8000,
    image: {
      src: '/merchandise/pin-jumanji.webp',
      alt: 'Maskot Jumanji berpose dengan satu lutut terangkat di bagian depan pin',
    },
    variants: [],
  },
  {
    sku: 'pin-bintang-pink',
    kind: 'single',
    category: 'pin',
    name: 'Pin Bintang Pink',
    description: 'Pin bulat merah muda dengan wajah maskot, bintang, dan hati.',
    unitPrice: 8000,
    image: {
      src: '/merchandise/pin-bintang-pink.webp',
      alt: 'Pin dengan ilustrasi wajah maskot bertanduk dan peniti di sisi belakang',
    },
    variants: [],
  },
  {
    sku: 'cermin-jumanji',
    kind: 'single',
    category: 'cermin',
    name: 'Cermin Jumanji 3.0',
    description: 'Cermin saku bulat warna biru keunguan dengan maskot dan tulisan Jumanji 3.0.',
    unitPrice: 15000,
    image: {
      src: '/merchandise/cermin-jumanji.webp',
      alt: 'Sisi bergambar maskot dan sisi reflektif cermin yang memantulkan jendela',
    },
    variants: [],
  },
  {
    sku: 'cermin-otw-its',
    kind: 'single',
    category: 'cermin',
    name: 'Cermin OTW ITS',
    description: 'Cermin saku bulat warna ungu muda dengan maskot dan tulisan OTW ITS.',
    unitPrice: 15000,
    image: {
      src: '/merchandise/cermin-otw-its.webp',
      alt: 'Sisi bergambar maskot dan sisi reflektif cermin dengan tepian ungu',
    },
    alternateImage: {
      src: '/merchandise/cermin-otw-its-detail.webp',
      alt: 'Foto lain cermin OTW ITS dengan sisi bergambar maskot dan sisi cermin polos',
    },
    variants: [],
  },
]

const catalogBySku = new Map(catalog.map((product) => [product.sku, product]))

export function getProductVariants(product: CatalogProduct): readonly MerchVariant[] {
  return product.variants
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
        contents: [],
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
