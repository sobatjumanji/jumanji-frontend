import Link from 'next/link'
import { ArrowDoodle, NovaBurst } from '@/components/ui/stickers'

export function WebinarCta() {
  return (
    <section id="webinar" className="pb-12">
      <div className="container-page">
        <div data-motion-zone className="panel-violet relative overflow-hidden rounded-[28px] border-[3px] border-ink px-6 py-8 text-paper-2 sm:px-10 sm:py-10">
          <div
            className="pointer-events-none absolute inset-0 opacity-25 [background-image:radial-gradient(circle,#fff_1.4px,transparent_1.6px)] [background-size:22px_22px]"
            aria-hidden="true"
          />
          <NovaBurst
            className="anim-spin-slow pointer-events-none absolute -top-7 -right-6 h-28 w-28 opacity-70"
            color="#D3C2FF"
          />
          <h2 className="relative max-w-[18ch] font-display text-[clamp(1.8rem,4.2vw,2.9rem)] leading-[1.02] font-extrabold text-paper-2">
            Webinar Jumanji 3.0
          </h2>
          <p className="relative mt-2 max-w-[28rem] text-sm font-medium text-paper-2/80">
            Pendaftaran Webinar Jumanji 3.0 sudah dibuka!! Ayoo daftar sekarang!
          </p>
          <Link href="/webinar" className="btn btn-paper relative mt-5">
            Daftar webinar
            <ArrowDoodle className="h-4 w-8" />
          </Link>
        </div>
      </div>
    </section>
  )
}
