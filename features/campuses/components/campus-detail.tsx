import Link from 'next/link'
import { Suspense, ViewTransition, type CSSProperties } from 'react'
import { ChevronLeft } from '@/components/ui/icons'
import { campusIntros } from '@/features/campuses/campus-intros'
import { campusToneColor, campusWebsites, type Campus } from '@/features/campuses/data'
import { researchedDossiers } from '@/features/campuses/researched-dossiers'
import { campusKoji } from '@/features/campuses/koji'
import { unairProgramGroups, unairProgramSources } from '@/features/campuses/unair-programs'
import {
  getCachedCampusDelegation,
  type CampusDelegationData,
} from '@/features/photo-portal/server/public-delegation'
import { cn } from '@/lib/utils'
import { KojiPortrait, SojiList } from './campus-delegation'
import { CampusLogo } from './campus-logo'
import { CampusPrograms } from './campus-programs'

async function CampusKoji({
  delegationPromise,
  slug,
  fallbackName,
}: {
  delegationPromise: Promise<CampusDelegationData>
  slug: string
  fallbackName?: string
}) {
  const fallback = fallbackName ? { name: fallbackName } : undefined
  try {
    const { koji } = await delegationPromise
    if (!koji) return <KojiPortrait koji={fallback} />
    return (
      <KojiPortrait
        koji={{
          name: koji.name,
          major: koji.major,
          portrait: koji.portrait,
          photoAdjust: koji.photoAdjust,
        }}
      />
    )
  } catch {
    console.error('Public Koji could not be loaded', { slug })
    return <KojiPortrait koji={fallback} />
  }
}

async function CampusSoji({
  delegationPromise,
  slug,
}: {
  delegationPromise: Promise<CampusDelegationData>
  slug: string
}) {
  try {
    const { soji } = await delegationPromise
    return <SojiList members={soji} />
  } catch {
    console.error('Public Soji list could not be loaded', { slug })
    return <SojiList status="Daftar Soji belum bisa dimuat. Coba muat ulang halaman." />
  }
}

type Neighbours = {
  previous: Campus | null
  next: Campus | null
}

export function CampusDetail({ campus, neighbours }: { campus: Campus; neighbours: Neighbours }) {
  const tone = campusToneColor[campus.tone]
  const isUnair = campus.slug === 'unair'
  const kojiName = campusKoji[campus.slug]
  const website = campusWebsites[campus.slug]
  const research = researchedDossiers[campus.slug]
  const intro = campusIntros[campus.slug]
  const introName = campus.name.startsWith(campus.short) ? campus.name : `${campus.name} (${campus.short})`
  const delegationPromise = getCachedCampusDelegation(campus.slug)

  return (
    <ViewTransition
      key={campus.slug}
      enter={{
        'campus-next': 'campus-next',
        'campus-prev': 'campus-prev',
        default: 'none',
      }}
      exit={{
        'campus-next': 'campus-next',
        'campus-prev': 'campus-prev',
        default: 'none',
      }}
      default="none"
    >
      <article className="campus-detail pb-16">
        <div className="container-page pt-[calc(var(--nav-height)+2rem)]">
          <Link
            href="/kampus"
            prefetch={true}
            transitionTypes={['campus-collapse']}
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
              className="paper campus-hero isolate mt-4 grid grid-cols-[min(60%,36rem)_minmax(0,1fr)] grid-rows-[auto_1fr] overflow-hidden md:min-h-72"
              style={{ '--tone': tone } as CSSProperties}
            >
            <div
              className="col-start-1 row-start-1 grid min-w-0 grid-cols-[auto_minmax(0,1fr)] items-center gap-x-2 px-4 pt-4 sm:gap-x-4 sm:px-7 sm:pt-7 md:self-end"
            >
              <div className="relative w-fit [&_.logo-plate]:size-11 [&_.logo-plate]:p-1.5 sm:[&_.logo-plate]:size-16 sm:[&_.logo-plate]:p-2 lg:[&_.logo-plate]:size-24 lg:[&_.logo-plate]:p-2.5 xl:[&_.logo-plate]:size-28">
                <span className="nova-halo" aria-hidden="true" />
                <CampusLogo campus={campus} size="lg" />
              </div>
              <div className="relative min-w-0">
                <h1
                  className={cn(
                    'font-display leading-none font-extrabold break-words text-ink',
                    campus.dossier?.compactTitle
                      ? 'text-[clamp(1.25rem,4.7vw,3.25rem)]'
                      : 'text-[clamp(1.45rem,6vw,4rem)]',
                  )}
                >
                  {campus.short}
                </h1>
                <p className="mt-1 max-w-[34rem] text-xs leading-snug font-semibold break-words text-muted sm:mt-1.5 sm:text-sm">
                  {campus.name}
                </p>
              </div>
            </div>
            <div className="col-start-1 row-start-2 min-w-0 self-center px-4 py-4 sm:px-7 sm:py-5 md:self-start">
              <p className="text-xs leading-relaxed font-medium text-muted sm:text-sm">
                {intro ? (
                  <>
                    <strong className="text-ink">{introName}</strong> {intro.history}{' '}
                    <strong className="text-ink">{intro.milestone}</strong>. {intro.studies}
                    {intro.location && <> <em>{intro.location}</em></>}.
                  </>
                ) : (
                  campus.dossier?.summary ?? `${campus.name} · ${campus.city}`
                )}
              </p>
              {website && (
                <a
                  href={website}
                  className="mt-2 inline-block text-xs font-bold text-violet-deep underline underline-offset-2 sm:text-sm"
                >
                  Situs resmi {campus.short}
                </a>
              )}
            </div>
            <Suspense fallback={<KojiPortrait koji={kojiName ? { name: kojiName } : undefined} />}>
              <CampusKoji delegationPromise={delegationPromise} slug={campus.slug} fallbackName={kojiName} />
            </Suspense>
            </header>
          </ViewTransition>

          <div className="campus-detail-body mt-5 grid gap-4 md:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
          <aside className="min-w-0 self-start md:sticky md:top-28 md:col-start-2 md:row-start-1">
            <Suspense fallback={<SojiList status="Memuat daftar Soji…" />}>
              <CampusSoji delegationPromise={delegationPromise} slug={campus.slug} />
            </Suspense>
          </aside>
          {isUnair ? (
            <section className="paper-sm p-5 md:col-start-1 md:row-start-1">
              <h2 className="font-display text-xl font-extrabold">Program studi</h2>
              <p className="mt-2 text-sm leading-relaxed font-medium text-muted">
                Jelajahi program S1, D4, dan D3 berdasarkan fakultas.
              </p>
              <CampusPrograms groups={unairProgramGroups} sources={unairProgramSources} />
            </section>
          ) : research ? (
            <section className="paper-sm min-w-0 self-start p-5 md:col-start-1 md:row-start-1">
              <h2 className="font-display text-xl font-extrabold">Program studi</h2>
              <p className="mt-2 text-sm leading-relaxed font-medium text-muted">
                {research.note}
              </p>
              <CampusPrograms
                key={campus.slug}
                campusShort={campus.short}
                groups={research.groups}
                sources={research.sources}
              />
            </section>
          ) : (
            <section className="paper-sm min-w-0 self-start p-5 md:col-start-1 md:row-start-1">
              <div className="flex items-center justify-between gap-3">
                <h2 className="font-display text-xl font-extrabold">Program studi</h2>
                {campus.programs.length === 0 && (
                  <span className="text-[0.55rem] font-extrabold tracking-[0.12em] text-muted uppercase">
                    Menyusul
                  </span>
                )}
              </div>
              {campus.programs.length ? (
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm font-medium text-muted">
                  {campus.programs.map((program) => <li key={program}>{program}</li>)}
                </ul>
              ) : (
                <p className="mt-2 text-sm leading-relaxed font-medium text-muted">
                  Daftar program studi dilengkapi oleh delegasi menjelang hari-H.
                </p>
              )}
            </section>
          )}
        </div>

        <nav
          aria-label="Navigasi kampus"
          className="mt-8 grid gap-3 border-t-[2.5px] border-ink/15 pt-5 sm:grid-cols-2"
        >
          {neighbours.previous ? (
            <Link
              href={`/kampus/${neighbours.previous.slug}`}
              prefetch={true}
              transitionTypes={['campus-prev']}
              className="paper-sm p-4 transition-transform duration-200 ease-(--spring) [@media(hover:hover)]:hover:-translate-y-1 [@media(hover:hover)]:hover:-rotate-1 active:translate-y-[1px]"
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
              transitionTypes={['campus-next']}
              className="paper-sm p-4 text-right transition-transform duration-200 ease-(--spring) [@media(hover:hover)]:hover:-translate-y-1 [@media(hover:hover)]:hover:rotate-1 active:translate-y-[1px] sm:col-start-2"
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
    </ViewTransition>
  )
}
