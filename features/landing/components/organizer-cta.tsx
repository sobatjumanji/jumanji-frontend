import Link from 'next/link'
import { ArrowDoodle, StarBurst } from '@/components/ui/stickers'

export function OrganizerCta() {
  return (
    <section className="pb-12">
      <div className="container-page">
        <div className="relative overflow-hidden rounded-[28px] border-[3px] border-ink bg-violet px-6 py-8 text-paper-2 shadow-[8px_9px_0_var(--ink)] sm:px-10 sm:py-10">
          <div
            className="pointer-events-none absolute inset-0 opacity-25 [background-image:radial-gradient(circle,#fff_1.4px,transparent_1.6px)] [background-size:22px_22px]"
            aria-hidden="true"
          />
          <StarBurst
            className="absolute top-4 right-4 h-16 w-16 rotate-12 opacity-90"
            color="#FFC93C"
          />
          <span className="label label--gold relative">Panitia 2027</span>
          <h2 className="relative mt-4 max-w-[18ch] font-display text-[clamp(1.8rem,4.2vw,2.9rem)] leading-[1.02] font-extrabold text-paper-2">
            Di balik ledakan.
          </h2>
          <p className="relative mt-2 max-w-[28rem] text-sm font-medium text-paper-2/80">
            Kenalan sama yang menyiapkan booth, panggung, dan semua detail kecilnya.
          </p>
          <Link href="/organisator" className="btn btn-gold relative mt-5">
            Lihat struktur panitia
            <ArrowDoodle className="h-4 w-8" />
          </Link>
        </div>
      </div>
    </section>
  )
}
