import Link from 'next/link'
import { SiteChrome } from '@/components/layout/site-chrome'
import { ArrowRight, Sparkle } from '@/components/ui/icons'

export default function NotFound() {
  return (
    <SiteChrome>
      <div className="container-page flex min-h-[70dvh] flex-col items-start justify-center pt-[calc(var(--nav-height)+3rem)]">
        <span className="label label--violet">
          <Sparkle className="h-3 w-3" />
          404 · Sinyal hilang
        </span>
        <h1 className="mt-4 font-display text-[clamp(2rem,6vw,3.6rem)] leading-[1.05] font-extrabold tracking-[-0.04em] text-ink">
          Halaman ini tidak ada di peta bintang.
        </h1>
        <p className="mt-4 max-w-[34rem] text-sm leading-relaxed font-medium text-muted">
          Mungkin tautannya berubah, atau halamannya belum dibuat. Kembali ke beranda untuk mulai
          dari awal.
        </p>
        <Link href="/" className="btn btn-violet mt-6">
          Kembali ke beranda
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    </SiteChrome>
  )
}
