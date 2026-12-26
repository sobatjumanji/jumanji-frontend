import type { Metadata } from 'next'
import Link from 'next/link'
import type { ReactNode } from 'react'
import { DeerMascot } from '@/components/ui/deer-mascot'
import {
  ArrowRight,
  ArrowUpRight,
  Calendar,
  Info,
  Instagram,
  MapPin,
  Star,
} from '@/components/ui/icons'
import { NovaBurst, Sparkle, TicketIcon } from '@/components/ui/stickers'
import { links, type LinkIcon, type LinkItem } from '@/features/links/data'
import { site } from '@/lib/site'
import { cn } from '@/lib/utils'

export const metadata: Metadata = {
  title: 'Tautan',
  description: `Semua tautan resmi ${site.name} ${site.edition} — ${site.theme}, ${site.eventDateLabel} di ${site.venue}.`,
}

const iconClass = 'size-5'

const icons: Record<LinkIcon, ReactNode> = {
  campus: <Star className={iconClass} />,
  merch: <TicketIcon className={iconClass} color="currentColor" />,
  calendar: <Calendar className={iconClass} />,
  info: <Info className={iconClass} />,
  team: <Sparkle className={iconClass} color="#fff" />,
  instagram: <Instagram className={iconClass} />,
  home: <MapPin className={iconClass} />,
}

const tilts = ['-rotate-[0.6deg]', 'rotate-[0.5deg]', '-rotate-[0.3deg]', 'rotate-[0.7deg]']

function LinkTile({ item, index }: { item: LinkItem; index: number }) {
  const className = cn(
    'group relative flex min-h-[4.25rem] items-center gap-3.5 rounded-full border-[3px] border-ink py-2.5 pr-5 pl-2.5',
    'shadow-[4px_4px_0_var(--ink)] transition-[transform,box-shadow] duration-[160ms] ease-(--spring)',
    'hover:-translate-x-0.5 hover:-translate-y-0.5 hover:rotate-0 hover:shadow-[6px_7px_0_var(--ink)]',
    'active:translate-x-0.5 active:translate-y-[3px] active:shadow-[1px_1px_0_var(--ink)]',
    'focus-visible:outline-[3px] focus-visible:outline-offset-4 focus-visible:outline-violet',
    tilts[index % tilts.length],
    item.featured ? 'btn-violet text-white' : 'btn-paper text-ink backdrop-blur-[10px]',
  )

  const content = (
    <>
      <span
        aria-hidden="true"
        className={cn(
          'grid size-12 shrink-0 place-items-center rounded-full border-[2.5px] border-ink',
          item.featured ? 'bg-paper-2 text-violet' : 'logo-badge',
        )}
      >
        {icons[item.icon]}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-display text-[1.05rem] leading-tight font-extrabold tracking-[-0.02em]">
          {item.label}
        </span>
        <span
          className={cn(
            'mt-0.5 block truncate text-[0.74rem] font-semibold',
            item.featured ? 'text-white/80' : 'text-muted',
          )}
        >
          {item.caption}
        </span>
      </span>
      {item.external ? (
        <ArrowUpRight className="size-5 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      ) : (
        <ArrowRight className="size-5 shrink-0 transition-transform duration-200 group-hover:translate-x-1" />
      )}
      {item.external && <span className="sr-only"> (membuka situs lain)</span>}
    </>
  )

  if (item.external) {
    return (
      <a href={item.href} target="_blank" rel="noopener noreferrer" className={className}>
        {content}
      </a>
    )
  }

  return (
    <Link href={item.href} className={className}>
      {content}
    </Link>
  )
}

export default function LinksPage() {
  return (
    <main id="konten" className="container-page flex min-h-dvh justify-center py-8 sm:py-12">
      <div className="w-full max-w-[28rem]">
        <section aria-labelledby="links-title" className="paper overflow-hidden rounded-[28px] px-5 pt-6 pb-6 text-center">
          <span className="tape -top-2 left-1/2 -translate-x-1/2" aria-hidden="true" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-56 overflow-hidden">
            <div className="nova-halo absolute top-1/2 left-1/2 aspect-square w-80 -translate-x-1/2 -translate-y-1/2 text-violet" />
            <NovaBurst className="absolute top-5 right-5 size-12 rotate-12" />
            <Sparkle className="absolute top-24 left-6 size-6 text-violet-deep" />
          </div>

          <div className="relative mx-auto grid size-40 place-items-center">
            <div className="orb absolute inset-0 rounded-full border-[3px] border-ink" aria-hidden="true" />
            <DeerMascot
              sizes="80px"
              className="relative h-36 w-auto object-contain drop-shadow-[0_10px_16px_#3a10a84d]"
            />
          </div>

          <span className="label label--violet relative mt-5">
            <Sparkle aria-hidden="true" className="size-3" color="#fff" />
            {site.theme} · {site.edition}
          </span>
          <h1
            id="links-title"
            className="sticker-title relative mt-4 font-display text-[clamp(2.6rem,13vw,3.6rem)] font-extrabold"
          >
            JUMANJI 3.0
          </h1>
          <p className="relative mt-4 text-sm font-bold text-ink-soft">{site.tagline}</p>

          <div className="relative mt-4 flex flex-wrap justify-center gap-2">
            <span className="label label--pearl">
              <Calendar aria-hidden="true" className="size-3.5" />
              <time dateTime={site.eventDateISO}>{site.eventDateDayMonthYear}</time>
            </span>
            <span className="label">
              <MapPin aria-hidden="true" className="size-3.5" />
              {site.school}
            </span>
          </div>
        </section>

        <nav aria-label="Tautan Jumanji" className="mt-7">
          <ul className="flex flex-col gap-4">
            {links.map((item, index) => (
              <li key={item.href}>
                <LinkTile item={item} index={index} />
              </li>
            ))}
          </ul>
        </nav>

        <p className="mt-9 text-center text-[0.68rem] font-semibold text-muted">
          © {site.edition} {site.name} · {site.school}
        </p>
      </div>
    </main>
  )
}
