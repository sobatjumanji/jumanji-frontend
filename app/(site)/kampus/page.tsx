import type { Metadata } from 'next'
import { CampusSojiImageWarmup } from '@/features/campuses/components/campus-image-warmup-client'
import { CampusGrid } from '@/features/campuses/components/campus-grid'
import { site } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Jelajahi Kampus',
  description: `Kenali ${site.campusCount} delegasi kampus di Jumanji ${site.edition}.`,
}

export default function CampusesPage() {
  return (
    <div className="container-page pt-[calc(var(--nav-height)+3rem)] pb-16">
      <link rel="preload" as="image" href="/delegations/unair-koji-sample.webp" fetchPriority="low" />
      <CampusSojiImageWarmup />
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <h1 className="font-display text-[clamp(2.5rem,8vw,5rem)] leading-[0.92] font-extrabold text-ink">
          Pilih <span className="text-violet">kampusmu.</span>
        </h1>
        <p className="max-w-[22rem] text-sm leading-relaxed font-medium text-muted md:text-right">
          {site.campusCount} delegasi. Satu lapangan. Klik kartu untuk buka dossier delegasinya.
        </p>
      </div>
      <CampusGrid />
    </div>
  )
}
