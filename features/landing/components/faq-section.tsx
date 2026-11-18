import { SectionHeading } from '@/components/ui/section-heading'
import { Faq } from './faq'

export function FaqSection() {
  return (
    <section id="faq" className="section-pad">
      <div className="container-page grid gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
        <div className="self-start lg:sticky lg:top-28">
          <SectionHeading
            index="05"
            eyebrow="FAQ"
            title={
              <>
                Singkat
                <br />
                saja.
              </>
            }
          />
          <p className="mt-3 max-w-[18rem] text-sm leading-relaxed font-medium text-muted">
            Yang paling sering ditanyakan sebelum hari-H.
          </p>
          <p className="mt-5 hidden rotate-[-2deg] border-[2.5px] border-ink bg-pearl-soft px-3 py-2 font-display text-sm font-extrabold shadow-[3px_3px_0_var(--ink)] lg:inline-block">
            {`"Raih bintang, taklukkan tantangan."`}
          </p>
        </div>
        <Faq />
      </div>
    </section>
  )
}
