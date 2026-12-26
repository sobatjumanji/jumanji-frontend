import { Reveal } from '@/components/ui/reveal'
import { SectionHeading } from '@/components/ui/section-heading'
import { Barcode, Sparkle } from '@/components/ui/stickers'

const rundown = [
  { time: '07.00', title: 'Registrasi & gerbang dibuka', tag: 'Masuk' },
  { time: '07.30', title: 'Pembukaan', tag: 'Panggung' },
  { time: '08.00', title: 'Jelajah booth · Sesi 1', tag: 'Booth' },
  { time: '09.30', title: 'Talkshow alumni', tag: 'Panggung' },
  { time: '10.30', title: 'Jelajah booth · Sesi 2', tag: 'Booth' },
  { time: '12.00', title: 'Pengumuman & penutupan', tag: 'Panggung' },
]

export function Rundown() {
  return (
    <section id="rundown" className="section-pad">
      <div className="container-page">
        <SectionHeading
          title="Rundown Acara"
          note={
            <span className="inline-flex flex-wrap items-center gap-2">
              07.00 — 13.00 WIB
              <span className="stamp !text-[0.52rem]">Draf</span>
            </span>
          }
        />

        <Reveal className="mt-7">
          <div className="receipt relative mx-auto max-w-[52rem] overflow-hidden px-3 py-4 sm:px-6 sm:py-5">
            <ol className="divide-y-2 divide-dashed divide-ink/15">
              {rundown.map((item) => (
                <li
                  key={item.time}
                  className="group grid grid-cols-[auto_minmax(0,1fr)] items-start gap-x-3 gap-y-1 rounded-xl px-1 py-3 transition-colors duration-150 [@media(hover:hover)]:hover:bg-pearl-soft/60 sm:grid-cols-[5rem_minmax(0,1fr)_auto] sm:items-center sm:gap-4"
                >
                  <span className="row-span-2 self-center justify-self-start rounded-full border-2 border-ink bg-pearl px-2.5 py-1 font-display text-[0.78rem] font-extrabold tabular-nums shadow-[2px_2px_0_var(--ink)] transition-transform duration-200 ease-(--spring) [@media(hover:hover)]:group-hover:-rotate-3 [@media(hover:hover)]:group-hover:scale-105 sm:row-span-1 sm:text-sm">
                    {item.time}
                  </span>
                  <span className="text-[0.88rem] leading-tight font-extrabold text-ink transition-transform duration-200 ease-(--ease) [@media(hover:hover)]:group-hover:translate-x-1 sm:text-base">
                    {item.title}
                  </span>
                  <span className="col-start-2 justify-self-start rounded-full border-[1.5px] border-ink/25 px-2 py-0.5 text-[0.52rem] font-extrabold tracking-[0.1em] text-muted uppercase sm:col-start-auto">
                    {item.tag}
                  </span>
                </li>
              ))}
            </ol>

            <div className="mt-4 flex items-center justify-between gap-3 border-t-2 border-dashed border-ink/20 pt-3">
              <p className="flex items-center gap-1.5 text-[0.6rem] font-extrabold tracking-[0.12em] text-muted uppercase">
                <Sparkle className="h-3 w-3" />
                Jumanji 2027
              </p>
              <Barcode className="h-4 w-16 opacity-70" />
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
