'use client'

import { useRef, useState } from 'react'
import { Reveal } from '@/components/ui/reveal'
import { SectionHeading } from '@/components/ui/section-heading'
import { Sparkle, NovaBurst } from '@/components/ui/stickers'

const slots = [
  {
    title: 'Panggung',
    caption: 'Pembukaan & talkshow',
    bg: 'bg-[radial-gradient(circle_at_30%_25%,#E7DBFF,#F7F0FF_72%)]',
    rotate: '-2.5deg',
  },
  {
    title: 'Booth',
    caption: 'Jelajah booth kampus',
    bg: 'bg-[radial-gradient(circle_at_70%_30%,#FFD9EF,#F7F0FF_72%)]',
    rotate: '1.8deg',
  },
  {
    title: 'Talkshow',
    caption: 'Cerita alumni',
    bg: 'bg-[radial-gradient(circle_at_35%_70%,#EFE4FF,#F7F0FF_72%)]',
    rotate: '-1.4deg',
  },
  {
    title: 'Aftermovie',
    caption: 'Rekap hari-H',
    bg: 'bg-[radial-gradient(circle_at_60%_35%,#D9F6FF,#F7F0FF_72%)]',
    rotate: '2.4deg',
  },
]

export function Documentation() {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const trackRef = useRef<HTMLUListElement>(null)
  const [active, setActive] = useState(0)

  const scrollTrack = (direction: number) => {
    const track = trackRef.current
    const card = track?.firstElementChild
    if (!track || !card) return
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    track.scrollBy({
      left: direction * (card.clientWidth + gap),
      behavior: reduceMotion ? 'instant' : 'smooth',
    })
  }

  const open = (index: number) => {
    setActive(index)
    dialogRef.current?.showModal()
  }

  const close = () => dialogRef.current?.close()

  return (
    <section id="dokumentasi" className="section-pad">
      <div className="container-page">
        <SectionHeading
          title="Kilas balik Jumanji 2.0"
          note="Slot foto dan video. Materi menyusul dari tim media."
        />

        <Reveal className="mt-8">
          <div className="mb-3 flex justify-end gap-2">
            <button type="button" className="btn btn-paper btn-sm" onClick={() => scrollTrack(-1)} aria-label="Geser dokumentasi ke kiri">←</button>
            <button type="button" className="btn btn-paper btn-sm" onClick={() => scrollTrack(1)} aria-label="Geser dokumentasi ke kanan">→</button>
          </div>
          <ul ref={trackRef} className="flex snap-x snap-mandatory gap-6 overflow-x-auto px-3 pt-5 pb-5">
            {slots.map((slot, index) => (
              <li key={slot.title} className="relative w-[min(82vw,18rem)] shrink-0 snap-start lg:w-auto">
                <button
                  type="button"
                  onClick={() => open(index)}
                  style={{ transform: `rotate(${slot.rotate})` }}
                  className="polaroid group relative block w-full text-left transition-transform duration-200 hover:-translate-y-2 hover:rotate-0 focus-visible:-translate-y-2 focus-visible:rotate-0"
                  aria-label={`Buka dokumentasi ${slot.title}`}
                >
                  <span className="tape top-[-11px] left-1/2 -translate-x-1/2" aria-hidden="true" />
                  <span
                    className={`relative grid aspect-[4/3] w-full place-items-center overflow-hidden border-2 border-ink ${slot.bg}`}
                  >
                    <span className="absolute inset-3 border border-dashed border-ink/20" />
                    <NovaBurst
                      className="h-11 w-11 opacity-80 transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110"
                      color="#B48CFF"
                    />
                    <span className="absolute bottom-2 left-2 text-[0.5rem] font-extrabold tracking-[0.14em] text-ink/50 uppercase">
                      Slot {String(index + 1).padStart(2, '0')}
                    </span>
                  </span>
                  <span className="mt-3 block font-display text-sm font-extrabold text-ink">
                    {slot.title}
                  </span>
                  <span className="mt-0.5 block text-[0.62rem] font-semibold text-muted">
                    {slot.caption}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </Reveal>
      </div>

      <dialog
        ref={dialogRef}
        className="lightbox"
        aria-label={`Dokumentasi ${slots[active].title}`}
        onClick={(event) => {
          if (event.target === dialogRef.current) close()
        }}
      >
        <div className="lightbox__card anim-unfold">
          <div className="flex items-center justify-between gap-3">
            <span className="label label--pearl">
              <Sparkle className="h-3 w-3" />
              Dokumentasi
            </span>
            <button
              type="button"
              onClick={close}
              className="grid h-9 w-9 place-items-center rounded-full border-[2.5px] border-ink bg-paper-2 shadow-[2px_2px_0_var(--ink)]"
              aria-label="Tutup dokumentasi"
            >
              <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
                <path
                  d="m6 6 12 12M18 6 6 18"
                  stroke="currentColor"
                  strokeWidth="2.6"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>

          <div
            className={`mt-3 grid aspect-[4/3] place-items-center rounded-xl border-[2.5px] border-ink ${slots[active].bg}`}
          >
            <NovaBurst className="h-16 w-16" color="#B48CFF" />
          </div>
          <p className="mt-3 font-display text-xl font-extrabold">{slots[active].title}</p>
          <p className="text-sm font-medium text-muted">
            {slots[active].caption} · Foto dan video menyusul.
          </p>
        </div>
      </dialog>
    </section>
  )
}
