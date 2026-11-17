import Link from 'next/link'
import { ArrowRight } from '@/components/ui/icons'

export default function NotFound() {
  return (
    <div className="container-page flex min-h-[70dvh] flex-col items-start justify-center pt-[var(--nav-height)]">
      <p className="eyebrow text-cyan">404 · Sinyal hilang</p>
      <h1 className="mt-3 font-display text-[clamp(2rem,6vw,3.6rem)] leading-[1.05] font-semibold tracking-[-0.04em] text-ink">
        Halaman ini tidak ada di peta bintang.
      </h1>
      <p className="mt-4 max-w-[34rem] text-sm leading-relaxed text-muted">
        Mungkin tautannya berubah, atau halamannya belum dibuat. Kembali ke beranda untuk mulai
        dari awal.
      </p>
      <Link href="/" className="btn btn-primary mt-6">
        Kembali ke beranda
        <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  )
}
