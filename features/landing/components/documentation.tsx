'use client'

import Image from 'next/image'
import { useEffect, useId, useRef, useState, type CSSProperties } from 'react'
import { Reveal } from '@/components/ui/reveal'
import { SectionHeading } from '@/components/ui/section-heading'
import { Sparkle } from '@/components/ui/stickers'
import { cn } from '@/lib/utils'

const photos = [
  {
    src: '/documentation/panggung-utama.webp',
    title: 'Panggung Utama',
    caption: 'Pembukaan acara di panggung Jumanji 2.0',
    alt: 'Dua MC membawakan acara pembukaan di atas panggung utama Jumanji 2.0',
    rotate: '-2.5deg',
    position: 'object-center',
  },
  {
    src: '/documentation/parade-delegasi.webp',
    title: 'Parade Delegasi',
    caption: 'Perwakilan lintas kampus di panggung utama',
    alt: 'Perwakilan delegasi dari berbagai perguruan tinggi berpose bersama membawa bendera dan atribut kampus di panggung Jumanji 2.0',
    rotate: '1.8deg',
    position: 'object-center',
  },
  {
    src: '/documentation/defile-lapangan.webp',
    title: 'Defile Karpet Merah',
    caption: 'Sambutan siswa kelas XII di lapangan basket',
    alt: 'Delegasi kampus melangkah di karpet merah lapangan basket disambut tepuk tangan siswa kelas XII MAN 1 Jember',
    rotate: '-1.4deg',
    position: 'object-[50%_40%]',
  },
  {
    src: '/documentation/euforia-parade.webp',
    title: 'Euforia Parade',
    caption: 'Delegasi menyapa siswa sepanjang parade',
    alt: 'Delegasi kampus mengibarkan bendera sambil tersenyum menyapa siswa yang bersorak di sisi karpet merah',
    rotate: '2.4deg',
    position: 'object-[50%_30%]',
  },
  {
    src: '/documentation/yel-yel-kampus.webp',
    title: 'Yel-Yel Kampus',
    caption: 'Sorak semangat delegasi bersama maskot',
    alt: 'Delegasi kampus meneriakkan yel-yel dengan penuh semangat bersama maskot di atas panggung',
    rotate: '-2.1deg',
    position: 'object-[50%_30%]',
  },
  {
    src: '/documentation/jelajah-booth.webp',
    title: 'Jelajah Booth',
    caption: 'Suasana hangat di booth konsultasi kampus',
    alt: 'Delegasi dan siswa berfoto akrab di sekitar booth konsultasi yang penuh brosur dan atribut kampus',
    rotate: '1.6deg',
    position: 'object-[50%_25%]',
  },
  {
    src: '/documentation/antusiasme-siswa.webp',
    title: 'Antusiasme Siswa',
    caption: 'Siswa kelas XII berburu info dan brosur kampus',
    alt: 'Empat siswa MAN 1 Jember tersenyum ke kamera sambil menunjukkan brosur informasi program studi',
    rotate: '-1.8deg',
    position: 'object-[50%_25%]',
  },
  {
    src: '/documentation/sharing-alumni.webp',
    title: 'Obrolan Alumni',
    caption: 'Momen akrab siswa bersama alumni di lapangan',
    alt: 'Siswa kelas XII berfoto bersama alumni di tengah keramaian lapangan basket saat sesi jelajah kampus',
    rotate: '2.2deg',
    position: 'object-[50%_25%]',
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
        {photos.map((photo, index) => (
          <li key={photo.src} className="min-w-0 snap-start">
            <button
              type="button"
              onClick={() => open(index)}
              style={{ '--doc-tilt': photo.rotate } as CSSProperties}
              className="polaroid group relative block h-full w-full rotate-(--doc-tilt) pb-5 text-left motion-safe:transition-transform motion-safe:duration-200 motion-safe:hover:-translate-y-1 motion-safe:hover:rotate-0 motion-safe:focus-visible:-translate-y-1 motion-safe:focus-visible:rotate-0"
              aria-label={`Buka foto ${photo.title}`}
            >
              <span className="tape top-[-11px] left-1/2 -translate-x-1/2" aria-hidden="true" />
              <span className="relative block aspect-[4/3] w-full overflow-hidden border-2 border-ink bg-paper-3">
                <Image
                  src={photo.src}
                  alt={photo.alt}
                  fill
                  sizes="(min-width: 1024px) 22vw, (min-width: 640px) 44vw, 80vw"
                  className={cn(
                    'object-cover motion-safe:transition-transform motion-safe:duration-300 motion-safe:group-hover:scale-105',
                    photo.position,
                  )}
                />
              </span>
              <span className="mt-3 block font-display text-base font-extrabold text-ink">
                {photo.title}
              </span>
              <span className="mt-0.5 block text-xs font-semibold text-muted">
                {photo.caption}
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
  const current = photos[active]

  const open = (index: number) => {
    setActive(index)
    dialogRef.current?.showModal()
  }

  const close = () => dialogRef.current?.close()
  const step = (delta: -1 | 1) => setActive((prev) => (prev + delta + photos.length) % photos.length)

  return (
    <section id="dokumentasi" className="section-pad">
      <div className="container-page">
        <SectionHeading
          title="Kilas balik Jumanji 2.0"
          note="Cuplikan momen seru dari panggung, parade, hingga booth Jumanji 2.0."
        />

        <Reveal className="mt-8">
          <DocumentationCarousel open={open} />
        </Reveal>
      </div>

      <dialog
        ref={dialogRef}
        className="lightbox"
        aria-label={`Dokumentasi ${current.title}`}
        onClick={(event) => {
          if (event.target === dialogRef.current) close()
        }}
      >
        <div className="lightbox__card anim-unfold">
          <div className="flex items-center justify-between gap-3">
            <span className="label label--pearl">
              <Sparkle className="h-3 w-3" />
              Dokumentasi · {active + 1}/{photos.length}
            </span>
            <button
              type="button"
              onClick={close}
              className="grid size-11 place-items-center rounded-full border-[2.5px] border-ink bg-paper-2 shadow-[2px_2px_0_var(--ink)]"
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

          <div className="relative mt-3 aspect-video w-full overflow-hidden rounded-xl border-[2.5px] border-ink bg-paper-3">
            <Image
              src={current.src}
              alt={current.alt}
              fill
              sizes="(min-width: 640px) 616px, 92vw"
              className="object-cover"
            />
          </div>

          <div className="mt-3 flex items-end justify-between gap-3">
            <div className="min-w-0">
              <p className="font-display text-xl font-extrabold">{current.title}</p>
              <p className="text-sm font-medium text-muted">{current.caption}</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button
                type="button"
                onClick={() => step(-1)}
                className="btn btn-paper size-11 min-h-11 p-0"
                aria-label="Foto sebelumnya"
              >
                <span aria-hidden="true">←</span>
              </button>
              <button
                type="button"
                onClick={() => step(1)}
                className="btn btn-paper size-11 min-h-11 p-0"
                aria-label="Foto berikutnya"
              >
                <span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        </div>
      </dialog>
    </section>
  )
}
