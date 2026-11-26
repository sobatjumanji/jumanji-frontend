import Image from 'next/image'
import Link from 'next/link'
import { navItems, site } from '@/lib/site'

export function SiteFooter() {
  return (
    <footer className="glass relative mt-6 border-t-[3px] border-ink">
      <div className="container-page py-10">
        <div className="grid gap-8 md:grid-cols-[1.3fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <Image src="/brand/jumanji-monochrome.svg" alt="" width={40} height={40} unoptimized />
              <span className="font-display text-sm font-extrabold tracking-[0.14em]">
                JUMANJI
              </span>
            </div>
            <p className="mt-4 max-w-[24rem] text-sm leading-relaxed font-medium text-muted">
              Campus expo tahunan {site.school}. {site.campusCount} delegasi kampus, satu
              lapangan, satu hari.
            </p>
          </div>

          <nav aria-label="Navigasi footer">
            <h2 className="text-[0.62rem] font-extrabold tracking-[0.18em] text-muted uppercase">
              Jelajahi
            </h2>
            <ul className="mt-3 space-y-2">
              {navItems.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm font-bold text-ink/75 transition-colors hover:text-violet"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
              <li>
                <Link href="/kampus" className="text-sm font-bold text-ink/75 transition-colors hover:text-violet">
                  Jelajahi Kampus
                </Link>
              </li>
            </ul>
          </nav>

          <div>
            <h2 className="text-[0.62rem] font-extrabold tracking-[0.18em] text-muted uppercase">
              Media sosial
            </h2>
            <a href={site.instagram} className="btn btn-paper mt-3">
              Instagram @jumanji.3.0
            </a>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t-[2.5px] border-ink pt-5 text-[0.68rem] font-semibold text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {site.edition} Jumanji · {site.school}
          </p>
        </div>
      </div>
    </footer>
  )
}
