'use client'

import { useEffect, useId, useRef, useState, type CSSProperties } from 'react'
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

function DocumentationCarousel({ open }: { open: (index: number) => void }) {
  const trackRef = useRef<HTMLUListElement>(null)
  const trackId = useId()
  const [edges, setEdges] = useState({ start: true, end: true })

  useEffect(() => {
    const track = trackRef.current
    if (!track) return

    const syncEdges = () => {
      const start = track.scrollLeft <= 1
      const end = track.scrollWidth - track.clientWidth - track.scrollLeft <= 1
      setEdges((prev) => (prev.start === start && prev.end === end ? prev : { start, end }))
    }

    const resize = new ResizeObserver(syncEdges)
    resize.observe(track)
    track.addEventListener('scroll', syncEdges, { passive: true })
    syncEdges()
    return () => {
      resize.disconnect()
      track.removeEventListener('scroll', syncEdges)
    }
  }, [])

  const scrollTrack = (direction: -1 | 1) => {
    const track = trackRef.current
    const card = track?.firstElementChild
    if (!track || !card || (direction === -1 ? edges.start : edges.end)) return
    const gap = parseFloat(getComputedStyle(track).columnGap) || 0
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    track.scrollBy({
      left: direction * (card.getBoundingClientRect().width + gap),
      behavior: reduceMotion ? 'instant' : 'smooth',
    })
  }

  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-1 px-1.5">
      <button
        type="button"
        className="btn btn-paper size-11 min-h-11 p-0 aria-disabled:cursor-default aria-disabled:opacity-40"
        aria-label="Geser dokumentasi ke kiri"
        aria-controls={trackId}
        aria-disabled={edges.start}
        tabIndex={edges.start ? -1 : 0}
        onClick={() => scrollTrack(-1)}
      >
        <span aria-hidden="true">←</span>
      </button>
      <ul
        id={trackId}
        ref={trackRef}
        className="grid min-w-0 snap-x snap-mandatory auto-cols-[85%] grid-flow-col gap-4 overflow-x-auto overscroll-x-contain scroll-px-4 px-4 py-6 sm:auto-cols-[calc((100%-1rem)/2)] lg:auto-cols-[calc((100%-3rem)/4)]"
      >
        {slots.map((slot, index) => (
          <li key={slot.title} className="min-w-0 snap-start">
            <button
              type="button"
              onClick={() => open(index)}
              style={{ '--doc-tilt': slot.rotate } as CSSProperties}
              className="polaroid group relative block h-full w-full rotate-(--doc-tilt) pb-5 text-left motion-safe:transition-transform motion-safe:duration-200 motion-safe:hover:-translate-y-1 motion-safe:hover:rotate-0 motion-safe:focus-visible:-translate-y-1 motion-safe:focus-visible:rotate-0"
              aria-label={`Buka dokumentasi ${slot.title}`}
            >
              <span className="tape top-[-11px] left-1/2 -translate-x-1/2" aria-hidden="true" />
              <span
                className={`relative grid aspect-[4/3] w-full place-items-center overflow-hidden border-2 border-ink ${slot.bg}`}
              >
                <span className="absolute inset-3 border border-dashed border-ink/20" />
                <NovaBurst
                  className="h-11 w-11 opacity-80 motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:rotate-12 motion-safe:group-hover:scale-110"
                  color="#B48CFF"
                />
                <span className="absolute bottom-2 left-2 text-[0.5rem] font-extrabold tracking-[0.14em] text-ink/50 uppercase">
                  Slot {String(index + 1).padStart(2, '0')}
                </span>
              </span>
              <span className="mt-3 block font-display text-base font-extrabold text-ink">
                {slot.title}
              </span>
              <span className="mt-0.5 block text-xs font-semibold text-muted">
                {slot.caption}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <button
        type="button"
        className="btn btn-paper size-11 min-h-11 p-0 aria-disabled:cursor-default aria-disabled:opacity-40"
        aria-label="Geser dokumentasi ke kanan"
        aria-controls={trackId}
        aria-disabled={edges.end}
        tabIndex={edges.end ? -1 : 0}
        onClick={() => scrollTrack(1)}
      >
        <span aria-hidden="true">→</span>
      </button>
    </div>
  )
}

export function Documentation() {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [active, setActive] = useState(0)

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
          <DocumentationCarousel open={open} />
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
