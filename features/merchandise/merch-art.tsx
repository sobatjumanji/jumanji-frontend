import Image from 'next/image'
import { Sparkle, StarBurst } from '@/components/ui/stickers'
import type { CatalogProduct } from './catalog'
import styles from './storefront.module.css'

function Shirt() {
  return (
    <g stroke="#1a0f38" strokeWidth="3" strokeLinejoin="round">
      <path d="M66 27 43 32 21 51l14 23 15-9v58h80V65l15 9 14-23-22-19-23-5Z" fill="#733af1" />
      <path d="M66 27c6 22 42 22 48 0" fill="#c7adff" />
      <path d="m90 50 5 15 16-4-10 13 12 9-16 1 2 15-9-12-9 12 2-15-16-1 12-9-10-13 16 4Z" fill="#ff70b9" />
      <path d="M90 66c1 5 4 8 9 9-5 1-8 4-9 9-1-5-4-8-9-9 5-1 8-4 9-9Z" fill="#fff" strokeWidth="1.6" />
      <path d="M57 115h66" stroke="#b99aff" strokeWidth="1.8" strokeDasharray="2 3" />
    </g>
  )
}

function Tote() {
  return (
    <g stroke="#1a0f38" strokeWidth="3" strokeLinejoin="round">
      <path d="M71 57V35a19 19 0 0 1 38 0v22h-8V35a11 11 0 0 0-22 0v22Z" fill="#d3c2ff" />
      <path d="M51 51h78l-6 73H57Z" fill="#f2e7ff" />
      <circle cx="90" cy="86" r="16" fill="#4fd6ea" />
      <ellipse cx="90" cy="86" rx="24" ry="6" transform="rotate(-25 90 86)" fill="none" strokeWidth="2" />
      <path d="M63 115h54" stroke="#9580bb" strokeWidth="1.8" strokeDasharray="2 3" />
    </g>
  )
}

function Stickers() {
  return (
    <g transform="rotate(9 90 75)" stroke="#1a0f38" strokeWidth="3" strokeLinejoin="round">
      <rect x="54" y="22" width="73" height="103" rx="7" fill="#fbf8ff" />
      <path d="m76 36 3 8 9 3-9 2-3 10-2-10-10-2 10-3Z" fill="#ff70b9" strokeWidth="2" />
      <path d="m105 44 3 7 7 3-7 2-3 8-2-8-8-2 8-3Z" fill="#d3c2ff" strokeWidth="2" />
      <circle cx="92" cy="82" r="14" fill="#4fd6ea" strokeWidth="2" />
      <ellipse cx="92" cy="82" rx="23" ry="5.5" transform="rotate(-24 92 82)" fill="none" strokeWidth="2" />
      <path d="M67 109h46" stroke="#9580bb" strokeWidth="2" strokeDasharray="2 3" />
    </g>
  )
}

export function MerchDrawing({ art }: { art: CatalogProduct['art'] }) {
  return (
    <svg viewBox="0 0 180 142" aria-hidden="true" focusable="false">
      {art === 'shirt' && <Shirt />}
      {art === 'tote' && <Tote />}
      {art === 'stickers' && <Stickers />}
      {art === 'orbit' && (
        <>
          <g transform="translate(-13 0) rotate(-7 90 75)"><Tote /></g>
          <g transform="translate(75 47) scale(.62)"><Stickers /></g>
        </>
      )}
      {art === 'supernova' && (
        <>
          <g transform="translate(45 -5) rotate(10 90 75) scale(.88)"><Tote /></g>
          <g transform="translate(-7 6) rotate(-9 90 75) scale(.88)"><Shirt /></g>
          <g transform="translate(72 56) scale(.56)"><Stickers /></g>
        </>
      )}
    </svg>
  )
}

export function CollectedMerchArt() {
  return (
    <svg viewBox="0 0 240 156" aria-hidden="true" focusable="false" className="mx-auto mt-4 w-full max-w-64">
      <ellipse cx="120" cy="79" rx="107" ry="64" fill="#e7dbff" />
      <ellipse cx="120" cy="83" rx="101" ry="31" transform="rotate(-16 120 83)" fill="none" stroke="#fff" strokeWidth="2" strokeDasharray="4 6" />
      <g stroke="#1a0f38" strokeWidth="2.5" strokeLinejoin="round" strokeLinecap="round">
        <path d="m51 45 3 9 9 3-9 3-3 9-3-9-9-3 9-3Z" fill="#ff80c4" />
        <path d="m190 30 2 7 7 2-7 2-2 7-2-7-7-2 7-2Z" fill="#4fd6ea" />
        <path d="m54 111 6 4m-2-11 2 6m123 7 6-4m-3 12 6-5" fill="none" />
        <g transform="rotate(-8 117 91)">
          <path d="M100 61V43a17 17 0 0 1 34 0v18" fill="none" strokeWidth="4" />
          <path d="M83 58h71l3 72H79Z" fill="#6b3bf0" />
          <path d="M78 54h71l3 72H74Z" fill="#cfb8ff" />
          <circle cx="113" cy="90" r="20" fill="#9df0d4" />
          <path d="m103 90 7 7 13-14" fill="none" strokeWidth="4" />
        </g>
        <g transform="rotate(12 166 102)">
          <rect x="151" y="89" width="31" height="26" rx="7" fill="#fbf8ff" />
          <path d="m159 102 5 5 9-10" fill="none" strokeWidth="3" />
        </g>
      </g>
    </svg>
  )
}

export function ProductArt({ product }: { product: CatalogProduct }) {
  return (
    <div className={styles.productArt} data-art={product.art}>
      {product.image ? (
        <Image
          src={product.image.src}
          alt={product.image.alt}
          fill
          sizes="(min-width: 960px) 320px, (min-width: 570px) 50vw, 100vw"
          className="object-cover"
        />
      ) : (
        <>
          <Sparkle color="#ffffff" className="pointer-events-none absolute top-[20%] left-[14%] h-6 w-6" />
          <StarBurst color="#ff80c4" className="pointer-events-none absolute right-[12%] bottom-[24%] h-6 w-6" />
          <div className={styles.productDrawing}><MerchDrawing art={product.art} /></div>
          <span className={styles.artCaption}>Ilustrasi contoh</span>
        </>
      )}
    </div>
  )
}
