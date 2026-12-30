'use client'

import { cn } from '@/lib/utils'

type DualPhotoProps = {
  primarySrc: string
  secondarySrc: string
  swapped: boolean
  alt: string
  onSwap?: () => void
  onOpen?: () => void
  aspectClass?: string
  minimal?: boolean
}

export function DualPhoto({
  primarySrc,
  secondarySrc,
  swapped,
  alt,
  onSwap,
  onOpen,
  aspectClass = 'aspect-[4/4.6]',
  minimal = false,
}: DualPhotoProps) {
  const mainSrc = swapped ? secondarySrc : primarySrc
  const pipSrc = swapped ? primarySrc : secondarySrc
  const mainIsBlob = mainSrc.startsWith('blob:')
  const pipIsBlob = pipSrc.startsWith('blob:')

  return (
    <div
      className={cn(
        'relative w-full overflow-hidden bg-paper-3',
        aspectClass,
        minimal ? 'rounded-[8px]' : 'rounded-[14px] border-[2.5px] border-ink',
      )}
    >
      {onOpen ? (
        <button
          type="button"
          onClick={onOpen}
          className="block h-full w-full cursor-pointer p-0"
          aria-label={`Buka foto ${alt}`}
        >
          <img
            src={mainSrc}
            alt={alt}
            loading={mainIsBlob ? undefined : 'lazy'}
            decoding="async"
            className="h-full w-full object-cover"
          />
        </button>
      ) : (
        <img
          src={mainSrc}
          alt={alt}
          decoding="async"
          className="h-full w-full object-cover"
        />
      )}

      <button
        type="button"
        onClick={(event) => {
          if (!onSwap) return
          event.stopPropagation()
          onSwap()
        }}
        disabled={!onSwap}
        aria-label="Tukar posisi kamera"
        className={cn(
          'absolute top-2.5 left-2.5 aspect-[3/4] w-[31%] overflow-hidden bg-paper-2 p-0',
          minimal
            ? 'rounded-[8px] border-2 border-white shadow-[0_6px_14px_rgba(26,15,56,0.28)]'
            : 'rounded-[11px] border-[2.5px] border-ink shadow-[3px_3px_0_var(--ink)]',
          onSwap && 'cursor-pointer transition-transform duration-150 ease-(--spring) active:scale-95',
        )}
      >
        <img
          src={pipSrc}
          alt=""
          loading={pipIsBlob ? undefined : 'lazy'}
          decoding="async"
          className="h-full w-full object-cover"
        />
      </button>
    </div>
  )
}
