import { Reveal } from '@/components/ui/reveal'
import { SectionHeading } from '@/components/ui/section-heading'
import { Faq } from './faq'

export function FaqSection() {
  return (
    <section id="faq" className="section-pad">
      <div className="container-page grid gap-6 lg:grid-cols-[0.8fr_1.2fr] lg:gap-12">
        <div className="self-start lg:sticky lg:top-28">
          <SectionHeading title="FAQ" />
        </div>
        <Reveal>
          <Faq />
        </Reveal>
      </div>
    </section>
  )
}
