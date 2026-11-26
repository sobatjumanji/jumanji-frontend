import Link from 'next/link'
import { StarBurst } from '@/components/ui/stickers'
import { navItems, site } from '@/lib/site'

export function SiteFooter() {
  return (
    <footer className="glass relative mt-6 border-t-[3px] border-ink">
      <div className="container-page py-10">
        <div className="grid gap-8 md:grid-cols-[1.3fr_1fr_1fr]">
          <div>
            <div className="flex items-center gap-2.5">
              <span className="grid h-10 w-10 place-items-center rounded-full border-[2.5px] border-ink logo-badge">
                <StarBurst className="h-5 w-5" color="#FFFFFF" />
              </span>
              <span className="font-display text-sm font-extrabold tracking-[0.14em]">
                JUMANJI
              </span>
              <span className="label label--violet !min-h-0 !px-2 !py-0.5 !text-[0.5rem]">
                {site.edition}
              </span>
            </div>
            <p className="mt-4 max-w-[24rem] text-sm leading-relaxed font-medium text-muted">
              Campus expo tahunan {site.school}. {site.campusCount} delegasi kampus, satu
              lapangan, satu hari.
            </p>
            <p className="mt-4 inline-block rotate-[-2deg] rounded-full border-[2.5px] border-ink bg-pearl-soft px-3 py-1 font-display text-xs font-bold">
              {site.tagline}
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
              Hari-H
            </h2>
            <dl className="mt-3 space-y-2.5 text-sm">
              <div>
                <dt className="text-[0.6rem] font-bold tracking-[0.14em] text-muted uppercase">
                  Tanggal
                </dt>
                <dd className="font-bold text-ink">{site.eventDateLabel}</dd>
              </div>
              <div>
                <dt className="text-[0.6rem] font-bold tracking-[0.14em] text-muted uppercase">
                  Lokasi
                </dt>
                <dd className="font-bold text-ink">{site.venue}</dd>
              </div>
              <div>
                <dt className="text-[0.6rem] font-bold tracking-[0.14em] text-muted uppercase">
                  Kontak
                </dt>
                <dd className="font-semibold text-muted">Instagram panitia — menyusul</dd>
              </div>
            </dl>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t-[2.5px] border-ink pt-5 text-[0.68rem] font-semibold text-muted sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {site.edition} Jumanji · {site.school}
          </p>
          <p>Draf kerangka situs · dibuat oleh panitia</p>
        </div>
      </div>
    </footer>
  )
}
