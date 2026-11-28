import Link from 'next/link'
import { ArrowRight, Sparkle } from '@/components/ui/icons'

export default function CampusNotFound() {
  return (
    <div className="container-page flex min-h-[70dvh] flex-col items-start justify-center pt-[calc(var(--nav-height)+3rem)]">
      <span className="label label--violet">
        <Sparkle className="h-3 w-3" />
        404 · Kampus
      </span>
      <h1 className="mt-4 font-display text-[clamp(2rem,6vw,3.6rem)] leading-[1.05] font-extrabold tracking-[-0.04em] text-ink">
        Kampus ini belum ada di orbit.
      </h1>
      <p className="mt-4 max-w-[34rem] text-sm leading-relaxed font-medium text-muted">
        Alamat yang kamu buka tidak cocok dengan delegasi mana pun. Kembali ke daftar untuk
        melihat semua kampus yang hadir.
      </p>
      <Link href="/kampus" className="btn btn-violet mt-6">
        Lihat semua kampus
        <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  )
}
