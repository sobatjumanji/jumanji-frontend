'use client'

import Image from 'next/image'
import { useId, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import type { CatalogProduct } from './catalog'

type ProductPhotosProps = Pick<CatalogProduct, 'name' | 'image' | 'alternateImage'> & {
  eager: boolean
}

export function ProductPhotos({ name, image, alternateImage, eager }: ProductPhotosProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  const [active, setActive] = useState(0)
  const photos = alternateImage ? [image, alternateImage] : [image]
  const selected = photos[active]

  return (
    <div>
      <button
        type="button"
        className="group relative block aspect-square w-full border-b-[2.5px] border-ink bg-paper-2 focus-visible:z-10 focus-visible:outline-offset-[-6px]"
        aria-label={`Perbesar foto ${name}`}
        aria-haspopup="dialog"
        onClick={() => dialogRef.current?.showModal()}
      >
        <Image
          key={selected.src}
          src={selected.src}
          alt={selected.alt}
          fill
          sizes="(min-width: 1180px) 366px, (min-width: 960px) 32vw, (min-width: 570px) 46vw, 92vw"
          loading={eager ? 'eager' : 'lazy'}
          className="lightbox-photo object-contain transition-transform duration-300 ease-(--ease) [@media(hover:hover)]:group-hover:scale-[1.03]"
        />
        <span
          className="absolute right-3 bottom-3 grid size-10 place-items-center rounded-full border-2 border-ink bg-paper-2/95 text-ink shadow-[2px_2px_0_var(--ink)] transition-transform duration-180 ease-(--spring) [@media(hover:hover)]:group-hover:-translate-y-0.5 [@media(hover:hover)]:group-hover:scale-105"
          aria-hidden="true"
        >
          <svg
            viewBox="0 0 24 24"
            className="size-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          >
            <circle cx="10.5" cy="10.5" r="6.5" />
            <path d="m16 16 5 5M7.5 10.5h6m-3-3v6" />
          </svg>
        </span>
      </button>
      {photos.length > 1 && (
        <div
          className="flex items-center gap-2 border-b border-ink/15 px-4 py-2.5"
          role="group"
          aria-label={`Pilih foto ${name}`}
        >
          {photos.map((image, index) => (
            <button
              key={image.src}
              type="button"
              aria-label={`Foto ${index + 1} ${name}`}
              aria-pressed={active === index}
              onClick={() => setActive(index)}
              className={cn(
                'relative size-11 overflow-hidden rounded-lg border-2 bg-paper-2 transition-[border-color,transform] duration-160 ease-(--spring) active:scale-95',
                active === index ? 'border-violet ring-2 ring-violet/25' : 'border-ink/25 [@media(hover:hover)]:hover:border-ink',
              )}
            >
              <Image src={image.src} alt="" fill sizes="44px" className="object-cover" />
            </button>
          ))}
          <p className="ml-1 text-xs font-semibold text-ink-soft">{photos.length} foto</p>
        </div>
      )}
      <dialog
        ref={dialogRef}
        className="lightbox"
        aria-labelledby={titleId}
        onClick={(event) => {
          if (event.target === event.currentTarget) dialogRef.current?.close()
        }}
      >
        <div className="lightbox__card">
          <div className="flex items-center justify-between gap-3">
            <h2 id={titleId} className="pl-1 text-xl font-extrabold">
              {name}
            </h2>
            <button
              type="button"
              className="btn btn-paper btn-sm min-h-11 shrink-0"
              onClick={() => dialogRef.current?.close()}
            >
              Tutup
            </button>
          </div>
          <div className="relative mt-3 h-[min(65dvh,36rem)] w-full overflow-hidden rounded-xl border-2 border-ink bg-paper-2">
            <Image
              src={selected.src}
              alt={selected.alt}
              fill
              sizes="(min-width: 640px) 600px, 90vw"
              className="object-contain"
            />
          </div>
        </div>
      </dialog>
    </div>
  )
}
