import Image from 'next/image'
import { unairDelegation } from '@/features/campuses/unair-delegation'

export function KojiPortrait() {
  const { name, major, portrait } = unairDelegation.koji

  return (
    <figure className="koji-portrait relative col-start-2 row-span-2 row-start-1 flex min-h-40 min-w-0 flex-col justify-end sm:min-h-48 md:min-h-0">
      <Image
        src={portrait}
        alt="Foto contoh Koji"
        fill
        loading="eager"
        unoptimized
        className="object-contain object-bottom mix-blend-multiply"
      />
      <figcaption className="relative z-10 px-2 pb-2.5 text-center text-ink sm:pb-3">
        <p className="text-[0.625rem] leading-tight font-extrabold tracking-wider uppercase sm:text-xs">
          Koji
        </p>
        <p className="mt-0.5 font-display text-sm leading-tight font-extrabold break-words sm:text-lg">
          {name}
        </p>
        <p className="mt-0.5 text-[0.6875rem] leading-tight font-bold break-words sm:text-xs">
          {major}
        </p>
      </figcaption>
    </figure>
  )
}

export function SojiList() {
  return (
    <section aria-labelledby="soji-heading" className="paper p-5 sm:p-6">
      <h2 id="soji-heading" className="font-display text-xl leading-snug font-extrabold">
        Soji <span className="text-base font-bold text-violet-deep">(Sobat Jumanji)</span>
      </h2>
      <p className="mt-1 text-xs font-medium text-muted">Contoh data delegasi UNAIR.</p>
      <div
        role="region"
        aria-label="Anggota Soji"
        tabIndex={0}
        className="mt-3 max-h-48 overflow-y-auto border-t border-ink/15 px-1 [scrollbar-gutter:stable]"
      >
        <ul className="divide-y divide-dashed divide-ink/20">
          {unairDelegation.soji.map(({ name, major }) => (
            <li key={name} className="flex items-center gap-3 py-3">
              <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-xl border-2 border-ink bg-violet-soft text-violet-deep shadow-[2px_2px_0_var(--ink)]">
                <svg viewBox="0 0 24 24" className="size-6" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                  <circle cx="12" cy="8" r="3" />
                  <path d="M5 20v-1a7 7 0 0 1 14 0v1" />
                </svg>
              </span>
              <div>
                <p className="text-sm font-extrabold text-ink">{name}</p>
                <p className="text-xs font-medium text-muted">{major}</p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
