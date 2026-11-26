import Link from 'next/link'
import { ViewTransition, type CSSProperties } from 'react'
import { ChevronLeft, MapPin, Sparkle } from '@/components/ui/icons'
import { campusToneColor, type Campus } from '@/features/campuses/data'
import { unairProgramGroups, unairProgramSources } from '@/features/campuses/unair-programs'
import { cn } from '@/lib/utils'
import { KojiPortrait, SojiList } from './campus-delegation'
import { CampusLogo } from './campus-logo'
import { CampusPrograms } from './campus-programs'

const questions = ['Jurusan', 'Seleksi', 'Biaya', 'Kehidupan kampus']

type Neighbours = {
  previous: Campus | null
  next: Campus | null
}

export function CampusDetail({ campus, neighbours }: { campus: Campus; neighbours: Neighbours }) {
  const tone = campusToneColor[campus.tone]
  const isUnair = campus.slug === 'unair'

  return (
    <article className="pb-16">
      <div className="container-page pt-[calc(var(--nav-height)+2rem)]">
        <Link
          href="/kampus"
          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-muted transition-colors hover:text-violet"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Semua kampus
        </Link>

        <ViewTransition
          name={`campus-panel-${campus.slug}`}
          share="campus-panel"
          default="none"
        >
          <header
            className={cn(
              'paper campus-hero isolate mt-4 overflow-hidden',
              isUnair
                ? 'grid grid-cols-[min(60%,36rem)_minmax(0,1fr)] grid-rows-[auto_1fr] md:min-h-72'
                : 'p-4 sm:p-7',
            )}
            style={{ '--tone': tone } as CSSProperties}
          >
            <div
              className={cn(
                'grid min-w-0 items-center gap-x-2 sm:gap-x-4',
                isUnair
                  ? 'col-start-1 row-start-1 grid-cols-[auto_minmax(0,1fr)] px-4 pt-4 sm:px-7 sm:pt-7 md:grid-cols-[auto_minmax(0,1fr)_auto] md:self-end'
                  : 'grid-cols-[auto_minmax(0,1fr)_auto]',
              )}
            >
              <div className="relative w-fit [&_.logo-plate]:size-11 [&_.logo-plate]:p-1.5 sm:[&_.logo-plate]:size-16 sm:[&_.logo-plate]:p-2 lg:[&_.logo-plate]:size-24 lg:[&_.logo-plate]:p-2.5 xl:[&_.logo-plate]:size-28">
                <span className="nova-halo" aria-hidden="true" />
                <CampusLogo campus={campus} size="lg" />
              </div>
              <div className="relative min-w-0">
                <h1 className="font-display text-[clamp(1.45rem,6vw,4rem)] leading-none font-extrabold break-words text-ink">
                  {campus.short}
                </h1>
                <p className="mt-1 max-w-[34rem] text-xs leading-snug font-semibold break-words text-muted sm:mt-1.5 sm:text-sm">
                  {campus.name}
                </p>
              </div>
              <p
                className={cn(
                  'label label--violet justify-self-end gap-1 !px-1.5 max-sm:!text-[0.5rem] max-sm:!tracking-normal sm:gap-1.5 sm:!px-2.5',
                  isUnair && 'max-md:hidden',
                )}
              >
                <MapPin className="size-3 shrink-0" />
                {campus.city}
              </p>
            </div>
            {isUnair && (
              <>
                <div className="col-start-1 row-start-2 min-w-0 self-center px-4 py-4 sm:px-7 sm:py-5 md:self-start">
                  <p className="text-xs leading-relaxed font-medium text-muted sm:text-sm">
                    <strong className="text-ink">Universitas Airlangga (UNAIR)</strong> diresmikan di
                    Surabaya pada <strong className="text-ink">10 November 1954</strong>. Pilihan
                    studinya mencakup kesehatan, sains dan teknologi, ilmu sosial, humaniora, serta
                    vokasi. Di luar Surabaya, UNAIR juga memiliki fakultas di <em>Banyuwangi</em>.
                  </p>
                  <a
                    href="https://unair.ac.id/"
                    className="mt-2 inline-block text-xs font-bold text-violet-deep underline underline-offset-2 sm:text-sm"
                  >
                    Situs resmi UNAIR
                  </a>
                </div>
                <KojiPortrait />
              </>
            )}
          </header>
        </ViewTransition>

        {isUnair ? (
          <div className="campus-detail-body mt-5 grid gap-4 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            <aside className="self-start md:sticky md:top-28 md:col-start-2 md:row-start-1">
              <SojiList />
            </aside>
            <section className="paper-sm p-5 md:col-start-1 md:row-start-1">
              <h2 className="font-display text-xl font-extrabold">Program studi</h2>
              <p className="mt-2 text-sm leading-relaxed font-medium text-muted">
                Jelajahi program S1, D4, dan D3 berdasarkan fakultas.
              </p>
              <CampusPrograms groups={unairProgramGroups} sources={unairProgramSources} />
            </section>
          </div>
        ) : (
          <div className="campus-detail-body mt-5 grid gap-4 lg:grid-cols-[1.22fr_0.78fr]">
            <div className="space-y-4">
              <section className="paper-sm p-5">
                <h2 className="font-display text-xl font-extrabold">Kenali {campus.short}</h2>
                <p className="mt-2 text-sm leading-relaxed font-medium text-muted">
                  Alumni MAN 1 Jember yang kini kuliah di {campus.city}. Mampir ke booth dan tanya
                  langsung.
                </p>
              </section>
              <section className="paper-sm p-5">
                <h2 className="font-display text-xl font-extrabold">Tanya apa?</h2>
                <ul className="mt-3 flex flex-wrap gap-2">
                  {questions.map((question) => (
                    <li key={question} className="chip">
                      {question}
                    </li>
                  ))}
                </ul>
              </section>
              <section className="paper-sm p-5">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="font-display text-xl font-extrabold">Program studi</h2>
                  <span className="text-[0.55rem] font-extrabold tracking-[0.12em] text-muted uppercase">
                    Menyusul
                  </span>
                </div>
                <p className="mt-2 text-sm leading-relaxed font-medium text-muted">
                  Daftar program studi dilengkapi oleh delegasi menjelang hari-H.
                </p>
              </section>
            </div>
            <aside className="self-start lg:sticky lg:top-28">
              <DelegationCard campus={campus} />
            </aside>
          </div>
        )}

        <nav
          aria-label="Navigasi kampus"
          className="mt-8 grid gap-3 border-t-[2.5px] border-ink/15 pt-5 sm:grid-cols-2"
        >
          {neighbours.previous ? (
            <Link
              href={`/kampus/${neighbours.previous.slug}`}
              prefetch={true}
              className="paper-sm p-4 transition-transform hover:-translate-y-1 hover:-rotate-1"
            >
              <span className="flex items-center gap-1.5 text-[0.55rem] font-extrabold tracking-[0.12em] text-muted uppercase">
                <ChevronLeft className="h-3 w-3" /> Sebelumnya
              </span>
              <span className="mt-1.5 flex items-baseline gap-2 font-display text-sm font-extrabold text-ink">
                {neighbours.previous.short}
                <span className="truncate text-[0.65rem] font-semibold text-muted">
                  {neighbours.previous.city}
                </span>
              </span>
            </Link>
          ) : (
            <span />
          )}
          {neighbours.next ? (
            <Link
              href={`/kampus/${neighbours.next.slug}`}
              prefetch={true}
              className="paper-sm p-4 text-right transition-transform hover:-translate-y-1 hover:rotate-1 sm:col-start-2"
            >
              <span className="flex items-center justify-end gap-1.5 text-[0.55rem] font-extrabold tracking-[0.12em] text-muted uppercase">
                Selanjutnya <ChevronLeft className="h-3 w-3 rotate-180" />
              </span>
              <span className="mt-1.5 flex items-baseline justify-end gap-2 font-display text-sm font-extrabold text-ink">
                <span className="truncate text-[0.65rem] font-semibold text-muted">
                  {neighbours.next.city}
                </span>
                {neighbours.next.short}
              </span>
            </Link>
          ) : null}
        </nav>
      </div>
    </article>
  )
}

function DelegationCard({ campus }: { campus: Campus }) {
  return (
    <>
      <div className="paper p-5">
        <span className="label label--pearl">Kartu delegasi</span>
        <dl className="mt-4 space-y-2.5 text-sm">
          {[
            ['Koordinator', campus.coordinator ?? 'Menyusul'],
            ['Booth', campus.booth ?? 'Menyusul'],
            ['Instagram', campus.instagram ?? 'Menyusul'],
          ].map(([label, value]) => (
            <div
              key={label}
              className="flex items-baseline justify-between gap-4 border-b-2 border-dashed border-ink/15 pb-2 last:border-0 last:pb-0"
            >
              <dt className="text-[0.7rem] font-bold text-muted">{label}</dt>
              <dd className="text-right text-[0.78rem] font-extrabold text-ink">{value}</dd>
            </div>
          ))}
        </dl>

        <Link href="/kampus" className="btn btn-violet mt-4 w-full text-xs">
          <ChevronLeft className="h-4 w-4" />
          Kembali ke daftar
        </Link>

        <p className="mt-3 flex items-center gap-1.5 text-[0.62rem] font-semibold text-muted">
          <MapPin className="h-3 w-3 flex-none" />
          Booth di Lapangan Basket MAN 1 Jember
        </p>
      </div>

      <p className="mt-3 flex items-center gap-1.5 text-[0.62rem] font-semibold text-muted">
        <Sparkle className="h-3 w-3" />
        Data delegasi masih kerangka.
      </p>
    </>
  )
}
