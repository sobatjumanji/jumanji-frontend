import Link from 'next/link'
import { ArrowRight } from '@/components/ui/icons'

export default function CampusNotFound() {
  return (
    <div className="container-page flex min-h-[70dvh] flex-col items-start justify-center pt-[var(--nav-height)]">
      <p className="eyebrow text-cyan">404 · Kampus</p>
      <h1 className="mt-3 font-display text-[clamp(2rem,6vw,3.6rem)] leading-[1.05] font-semibold tracking-[-0.04em] text-ink">
        Kampus ini belum ada di orbit.
      </h1>
      <p className="mt-4 max-w-[34rem] text-sm leading-relaxed text-muted">
        Alamat yang kamu buka tidak cocok dengan delegasi mana pun. Kembali ke daftar untuk
        melihat 24 kampus yang hadir.
      </p>
      <Link href="/#kampus" className="btn btn-primary mt-6">
        Lihat semua kampus
        <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  )
}
