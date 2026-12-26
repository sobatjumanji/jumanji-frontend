import type { Metadata } from 'next'
import Image from 'next/image'
import { DeerMascot } from '@/components/ui/deer-mascot'
import { ArrowUpRight, Calendar, Instagram, Sparkle } from '@/components/ui/icons'
import { MotionScope } from '@/components/ui/motion-scope'
import { NovaBurst } from '@/components/ui/stickers'
import { site } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Segera Hadir',
  description: `Situs resmi ${site.name} ${site.edition}, campus expo ${site.school}, segera hadir.`,
}

export default function ComingSoonPage() {
  return (
    <MotionScope>
      <main id="konten" className="container-page grid min-h-dvh items-center py-8 sm:py-12">
      <section aria-labelledby="coming-soon-title" className="paper mx-auto w-full max-w-5xl overflow-hidden">
        <div className="grid items-center md:grid-cols-[1fr_0.75fr]">
          <div className="relative z-10 px-5 pt-7 pb-4 sm:px-10 sm:pt-10 md:py-14 lg:px-14">
            <Image
              src="/brand/jumanji-monochrome.svg"
              width={96}
              height={96}
              alt={`${site.name} ${site.edition}`}
              unoptimized
              className="mb-7 h-10 w-auto sm:mb-9 sm:h-12"
            />
            <span className="label label--violet">
              <Sparkle aria-hidden="true" className="size-3.5" />
              {site.theme} · {site.edition}
            </span>
            <h1 id="coming-soon-title" className="mt-4 font-display text-[clamp(3.25rem,8.5vw,7.25rem)] leading-[0.88] font-black tracking-[-0.065em] text-ink">
              Segera{' '}<span className="block text-violet">hadir.</span>
            </h1>
            <p className="mt-5 max-w-[34ch] text-base leading-relaxed font-semibold text-ink-soft sm:text-lg">
              Kami sedang menyiapkan situs resmi Jumanji. Nantikan kabar selanjutnya!
            </p>
            <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
              <p className="flex items-center gap-2 text-sm font-bold text-ink">
                <Calendar aria-hidden="true" className="size-4 text-violet" />
                <time dateTime={site.eventDateISO}>{site.eventDateDayMonthYear}</time>
              </p>
              <a href={site.instagram} className="btn btn-paper">
                <Instagram aria-hidden="true" className="size-4" />
                Kabar di Instagram
                <ArrowUpRight aria-hidden="true" className="size-4" />
              </a>
            </div>
          </div>
          <div data-motion-zone aria-hidden="true" className="relative isolate grid min-h-56 place-items-center overflow-hidden md:h-full">
            <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_center,var(--pearl),transparent_68%)]" />
            <div className="nova-halo absolute -z-10 aspect-square w-[85%] max-w-105 text-violet" />
            <div className="absolute aspect-[1.45] w-[72%] max-w-82 -rotate-24 rounded-[50%] border-2 border-dashed border-violet/35" />
            <NovaBurst className="pointer-events-none absolute top-[18%] right-[10%] size-11 rotate-12 sm:size-16" />
            <Sparkle className="pointer-events-none absolute bottom-[20%] left-[14%] size-6 text-violet-deep sm:size-8" />
            <DeerMascot
              sizes="(min-width: 768px) clamp(123px, 14.44vw, 210px), (min-width: 640px) 118px, 92px"
              className="relative h-51 w-auto object-contain drop-shadow-[0_12px_20px_#3a10a84d] sm:h-65 md:h-[clamp(17rem,32vw,29rem)]"
            />
          </div>
        </div>
      </section>
      </main>
    </MotionScope>
  )
}
