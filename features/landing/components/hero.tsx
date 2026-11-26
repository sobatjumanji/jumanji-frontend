import Link from 'next/link'
import { DeerMascot } from '@/components/ui/deer-mascot'
import { Magnetic } from '@/components/ui/magnetic'
import { ArrowDoodle, Sparkle, StarBurst, TicketIcon } from '@/components/ui/stickers'
import { campuses } from '@/features/campuses/data'
import { site } from '@/lib/site'
import { TicketStub } from './ticket-stub'

const floatingSlugs = ['unesa', 'its', 'ui', 'ugm']

const floating = floatingSlugs
  .map((slug) => campuses.find((campus) => campus.slug === slug))
  .filter((campus): campus is NonNullable<typeof campus> => Boolean(campus))

const positions = [
  'top-[1%] left-[1%] -rotate-6',
  'top-[7%] right-[0%] rotate-6',
  'bottom-[14%] left-[-1%] rotate-3',
  'bottom-[2%] right-[6%] -rotate-4',
]

export function Hero() {
  return (
    <section className="relative overflow-hidden pb-10 sm:pb-14">
      <div className="container-page pt-[calc(var(--nav-height)+clamp(1.6rem,4.5vh,3.4rem))]">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="label label--violet">Jumanji {site.edition}</span>
          <span className="label hidden min-[380px]:inline-flex">Campus Expo</span>
          <span className="label label--pearl">{site.eventDateShort}</span>
        </div>

        <div className="relative isolate">
          <span className="nova-title-glow" aria-hidden="true" />
          <h1 className="sticker-title mt-4 font-display text-[min(12.6vw,19vh,10.2rem)] font-extrabold">
            SUPERNOVA
          </h1>
        </div>

        <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-b-[3px] border-ink pb-4">
          <p className="text-[0.62rem] font-extrabold tracking-[0.2em] text-ink uppercase sm:text-[0.7rem]">
            {site.subtitle}
          </p>
          <p className="text-[0.6rem] font-extrabold tracking-[0.16em] text-muted uppercase">
            {site.school} · {site.eventDateShort}
          </p>
        </div>
      </div>

      <div className="container-page mt-7 grid items-center gap-8 md:grid-cols-[1.02fr_.98fr] md:gap-6 lg:gap-10">
        <div>
          <p className="max-w-[30rem] font-display text-[clamp(1.55rem,3.5vw,2.25rem)] leading-[1.1] font-extrabold text-ink">
            Raih bintang,
            <br />
            <span className="text-violet">taklukkan tantangan.</span>
          </p>
          <p className="mt-3 max-w-[26rem] text-sm leading-relaxed font-medium text-muted">
            24 kampus. Satu hari.
          </p>

          <div className="mt-6 flex flex-col items-stretch gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
            <Magnetic>
              <Link href="/kampus" className="btn btn-violet w-full sm:w-auto">
                Jelajahi Kampus
                <Sparkle className="h-4 w-4" />
              </Link>
            </Magnetic>
            <Link href="/#rundown" className="btn btn-paper w-full sm:w-auto">
              Lihat Rundown
            </Link>
          </div>

          <div className="mt-6">
            <TicketStub />
          </div>
        </div>

        <div className="relative mx-auto aspect-square w-full max-w-[31rem]">
          <div className="nova" aria-hidden="true">
            <span className="nova__rays" />
            <span className="nova__glow" />
            <span className="nova__ring nova__ring--outer" />
            <span className="nova__ring nova__ring--inner" />
            <span className="nova__orbit">
              <span />
            </span>
            <span className="nova__orbit nova__orbit--b">
              <span />
            </span>
          </div>

          <div className="orb absolute inset-[7%] rounded-full border-[3px] border-ink/15" aria-hidden="true" />

          <div className="nova-shock" aria-hidden="true" />
          <div className="nova-shock nova-shock--late" aria-hidden="true" />

          <div
            className="absolute inset-[14%] rounded-full border-[3px] border-dashed border-violet/35"
            aria-hidden="true"
          />
          <div
            className="absolute inset-[24%] rounded-full border-[2.5px] border-ink/10"
            aria-hidden="true"
          />

          <DeerMascot className="anim-float relative z-10 h-full w-full" />

          {floating.map((campus, index) => (
            <span
              key={campus.slug}
              className={`absolute z-20 grid h-14 w-14 place-items-center rounded-full border-[2.5px] border-ink bg-white/80 shadow-[2px_3px_0_var(--ink)] backdrop-blur-md ${positions[index]}`}
              style={{ animationDelay: `${index * -1.6}s` }}
              aria-hidden="true"
            >
              {campus.logo ? (
                <img
                  src={campus.logo}
                  alt=""
                  className="h-8 w-8 object-contain"
                  loading="lazy"
                  decoding="async"
                />
              ) : (
                <span className="font-display text-[0.5rem] font-extrabold">{campus.short}</span>
              )}
            </span>
          ))}

          <span className="label label--pearl absolute top-[28%] left-[-3%] z-30 -rotate-6 lg:top-[16%] lg:left-[-2%]">
            <StarBurst className="h-3 w-3" color="#FFFFFF" />
            24 Kampus
          </span>
          <span className="label label--magenta absolute right-[-2%] bottom-[18%] z-30 hidden rotate-3 lg:inline-flex">
            Gratis
          </span>
          <span className="absolute bottom-[1%] left-1/2 z-30 flex -translate-x-1/2 items-center gap-1.5 rounded-full border-[2.5px] border-ink bg-white/60 px-3 py-1 text-[0.52rem] font-extrabold tracking-[0.14em] whitespace-nowrap uppercase shadow-[2px_2px_0_var(--ink)] backdrop-blur-md">
            <TicketIcon className="h-3 w-4" />
            Maskot resmi
          </span>

          <Sparkle className="anim-twinkle absolute top-[4%] right-[18%] h-5 w-5" />
          <StarBurst className="anim-twinkle absolute bottom-[22%] left-[8%] h-4 w-4 [animation-delay:1.1s]" />
          <Sparkle className="anim-twinkle absolute top-[36%] left-[-1%] h-3.5 w-3.5 text-cyan [animation-delay:0.7s]" />
          <Sparkle className="anim-twinkle absolute right-[16%] bottom-[7%] h-3 w-3 text-magenta [animation-delay:1.9s]" />
          <ArrowDoodle className="absolute right-[6%] bottom-[30%] h-5 w-10 rotate-12 opacity-70" />
        </div>
      </div>
    </section>
  )
}
