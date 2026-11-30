import type { Metadata } from 'next'
import { ArrowDoodle, Barcode, NovaBurst, Planet, Sparkle } from '@/components/ui/stickers'
import { MerchDrawing } from '@/features/merchandise/merch-art'
import { checkoutEnabled } from '@/features/merchandise/server/config'
import { Storefront } from '@/features/merchandise/storefront'
import styles from '@/features/merchandise/storefront.module.css'
import { site } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Merchandise',
  description: `Jelajahi koleksi merchandise Jumanji ${site.edition}: produk satuan dan paket bertema ${site.theme}.`,
  robots: { index: false },
}

export default function MerchandisePage() {
  return (
    <div className="container-page pb-16 pt-[calc(var(--nav-height)+2rem)] sm:pt-[calc(var(--nav-height)+3rem)]">
      <section className={`paper ${styles.hero}`} aria-labelledby="merch-heading">
        <div className={styles.heroCopy}>
          <h1 id="merch-heading" className={styles.heroTitle}>
            Koleksi <span>{site.theme}.</span>
          </h1>
          <p className="mt-3 max-w-[29rem] text-sm leading-relaxed font-semibold text-muted sm:text-base">
            Bawa pulang sedikit antariksa dari {site.name}. Pilih produk satuan atau paket,
            lalu gabungkan favoritmu dalam satu pesanan.
          </p>
          <a href="#katalog-merch" className="btn btn-violet mt-5">
            Lihat koleksi <ArrowDoodle className="h-4 w-8" />
          </a>
        </div>
        <div aria-hidden="true" className={styles.heroArtwork}>
          <Planet className={styles.heroPlanet} />
          <div className={styles.heroOrbit} />
          <div className={styles.heroDrawing}><MerchDrawing art="supernova" /></div>
          <Sparkle color="#fff" className={styles.heroSparkle} />
          <NovaBurst className={styles.heroBurst} />
          <div className={styles.heroTicket}>
            <span>{site.name} · {site.edition}</span>
            <Barcode className="h-4 w-12" />
          </div>
        </div>
      </section>
      <Storefront checkoutEnabled={checkoutEnabled()} />
    </div>
  )
}
