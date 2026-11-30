import Link from 'next/link'
import { DeerMascot } from '@/components/ui/deer-mascot'
import { Sparkle, StarBurst } from '@/components/ui/stickers'
import { campuses } from '@/features/campuses/data'
import { site } from '@/lib/site'
import { TicketStub } from './ticket-stub'

const floatingSlugs = ['ui', 'ugm', 'itb', 'its', 'unair']

const floating = floatingSlugs
  .map((slug) => campuses.find((campus) => campus.slug === slug))
  .filter((campus): campus is NonNullable<typeof campus> => Boolean(campus))

const positions = [
  'top-[1%] left-[1%] -rotate-6',
  'top-[7%] right-[0%] rotate-6',
  'bottom-[14%] left-[-1%] rotate-3',
  'bottom-[2%] right-[6%] -rotate-4',
  'top-[44%] right-[-1%] rotate-3',
]

export function Hero() {
  return (
    <section className="relative overflow-hidden pb-10 sm:pb-14">
      <div className="container-page pt-[calc(var(--nav-height)+clamp(1.6rem,4.5vh,3.4rem))]">
        <div className="relative isolate">
          <span className="nova-title-glow" aria-hidden="true" />
          <h1 className="sticker-title font-display text-[min(12.6vw,19vh,10.2rem)] font-extrabold whitespace-nowrap">
            JUMANJI 3.0
          </h1>
        </div>

        <div className="mt-5 border-b-[3px] border-ink pb-4 sm:mt-6">
          <p className="text-[0.62rem] font-extrabold tracking-[0.2em] text-ink uppercase sm:text-[0.7rem]">
            {site.subtitle}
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
          <div className="mt-6 flex flex-col items-stretch gap-2.5 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
            <Link href="/kampus" className="btn btn-violet w-full sm:w-auto">
              Jelajahi Kampus
              <Sparkle className="h-4 w-4" />
            </Link>
            <Link href="/#rundown" className="btn btn-paper w-full sm:w-auto">
              Lihat Rundown
            </Link>
          </div>

          <div className="mt-6">
            <TicketStub />
          </div>
        </div>

        <div data-motion-zone className="relative mx-auto aspect-square w-full max-w-[31rem]">
          <div className="nova" aria-hidden="true">
            <span className="nova__rays" />
            <span className="nova__glow" />
            <span className="nova__ring nova__ring--outer" />
            <span className="nova__ring nova__ring--inner" />
          </div>

          <div className="orb absolute inset-[7%] rounded-full border-[3px] border-ink/15" aria-hidden="true" />
          <div className="nova-shock" aria-hidden="true" />

          <div
            className="absolute inset-[14%] rounded-full border-[3px] border-dashed border-violet/35"
            aria-hidden="true"
          />
          <div
            className="absolute inset-[24%] rounded-full border-[2.5px] border-ink/10"
            aria-hidden="true"
          />

          <DeerMascot
            sizes="(min-width: 1097px) 206px, (min-width: 1024px) calc(20.33vw - 21.14px), (min-width: 768px) calc(20.33vw - 17.89px), (min-width: 533px) 206px, calc(41.49vw - 15.28px)"
            className="anim-float absolute inset-x-0 top-[4%] z-10 mx-auto h-[92%] w-auto"
          />

          {floating.map((campus, index) => (
            <span
              key={campus.slug}
              className={`anim-campus-bubble absolute z-20 grid h-14 w-14 place-items-center rounded-full border-[2.5px] border-ink bg-white/85 shadow-[2px_3px_0_var(--ink)] ${positions[index]}`}
              style={{ animationDelay: `${-index * 1.4}s` }}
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

          <Sparkle className="anim-twinkle absolute top-[4%] right-[18%] h-5 w-5" />
          <StarBurst className="absolute bottom-[22%] left-[8%] h-4 w-4" />
          <Sparkle className="absolute top-[36%] left-[-1%] h-3.5 w-3.5 text-cyan" />
          <Sparkle className="anim-twinkle absolute right-[16%] bottom-[7%] h-3 w-3 text-magenta [animation-delay:-2s]" />
        </div>
      </div>
    </section>
  )
}
