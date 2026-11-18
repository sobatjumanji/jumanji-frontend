import Link from 'next/link'
import { ViewTransition } from 'react'
import type { CSSProperties } from 'react'
import { ChevronLeft, MapPin, Sparkle } from '@/components/ui/icons'
import { StarBurst } from '@/components/ui/stickers'
import { campusToneColor, type Campus } from '@/features/campuses/data'
import { CampusLogo } from './campus-logo'

const questions = ['Jurusan', 'Seleksi', 'Biaya', 'Kehidupan kampus']

type Neighbours = {
  previous: Campus | null
  next: Campus | null
}

export function CampusDetail({ campus, neighbours }: { campus: Campus; neighbours: Neighbours }) {
  const tone = campusToneColor[campus.tone]

  return (
    <article className="pb-16">
      <div className="container-page pt-[calc(var(--nav-height)+2rem)]">
        <Link
          href="/#kampus"
          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-muted transition-colors hover:text-violet"
        >
          <ChevronLeft className="h-3.5 w-3.5" />
          Semua kampus
        </Link>

        <header
          className="paper anim-unfold relative mt-4 overflow-hidden p-5 sm:p-8"
          style={{ '--tone': tone } as CSSProperties}
        >
          <div
            className="pointer-events-none absolute inset-0 opacity-30 [background:radial-gradient(60%_120%_at_10%_0%,var(--tone),transparent_62%)]"
            aria-hidden="true"
          />
          <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-7">
            <ViewTransition name={`campus-logo-${campus.slug}`}>
              <CampusLogo campus={campus} size="lg" />
            </ViewTransition>
            <div className="min-w-0 flex-1">
              <p className="label label--violet !min-h-0 !px-2 !py-0.5 !text-[0.5rem]">
                {campus.city} · {campus.type}
              </p>
              <h1 className="mt-3 font-display text-[clamp(2.3rem,6vw,4rem)] leading-none font-extrabold text-ink">
                {campus.short}
              </h1>
              <p className="mt-1.5 max-w-[34rem] text-sm leading-snug font-semibold text-muted">
                {campus.name}
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <span className="chip">Booth {campus.booth ?? 'menyusul'}</span>
                <span className="chip">Koordinator {campus.coordinator ?? 'menyusul'}</span>
              </div>
            </div>

            <div className="hidden shrink-0 flex-col items-end gap-2.5 lg:flex">
              <span className="stamp anim-stamp [animation-delay:280ms]">Delegasi 2027</span>
              <div className="relative h-[138px] w-[158px] rotate-2 rounded-2xl border-[2.5px] border-ink bg-pearl-soft p-3.5 shadow-[5px_5px_0_var(--ink)]">
                <p className="font-display text-[0.58rem] font-extrabold tracking-[0.18em] text-ink">
                  SUPERNOVA
                </p>
                <StarBurst className="absolute top-2.5 right-2.5 h-7 w-7 rotate-12" />
                <p className="mt-2 font-display text-[2.1rem] leading-none font-extrabold text-ink">
                  16.01
                </p>
                <p className="mt-1 text-[0.55rem] font-extrabold tracking-[0.1em] text-ink/70">
                  2027 · MAN 1 JEMBER
                </p>
              </div>
            </div>
          </div>
        </header>

        <div className="mt-5 grid gap-4 lg:grid-cols-[1.22fr_0.78fr]">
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
            <div className="paper p-5">
              <span className="label label--pearl">Kartu delegasi</span>
              <dl className="mt-4 space-y-2.5 text-sm">
                {[
                  ['Kota', campus.city],
                  ['Jenis', campus.type],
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

              <Link href="/#kampus" className="btn btn-violet mt-4 w-full text-xs">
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
          </aside>
        </div>

        <nav
          aria-label="Navigasi kampus"
          className="mt-8 grid gap-3 border-t-[2.5px] border-ink/15 pt-5 sm:grid-cols-2"
        >
          {neighbours.previous ? (
            <Link
              href={`/kampus/${neighbours.previous.slug}`}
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
