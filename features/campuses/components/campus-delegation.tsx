import Image from 'next/image'
import type { Delegate } from '@/features/campuses/data'
import { cn } from '@/lib/utils'

export function KojiPortrait({ koji, sample }: { koji?: Delegate; sample?: boolean }) {
  return (
    <figure className="koji-portrait relative col-start-2 row-span-2 row-start-1 flex min-h-40 min-w-0 flex-col justify-end sm:min-h-48 md:min-h-0">
      {koji?.portrait ? (
        <Image
          src={koji.portrait}
          alt={sample ? 'Foto contoh Koji' : ''}
          fill
          loading="eager"
          unoptimized
          className="object-contain object-bottom mix-blend-multiply"
        />
      ) : (
        <div className="grid flex-1 place-items-center pt-4" aria-hidden="true">
          <PersonPlaceholder className="size-14 rounded-full border border-ink/15 bg-paper-2/60 text-violet-deep sm:size-20" iconClassName="size-7 sm:size-10" />
        </div>
      )}
      <figcaption className="relative z-10 px-2 pb-2.5 text-center text-ink sm:pb-3">
        <p className="text-[0.625rem] leading-tight font-extrabold tracking-wider uppercase sm:text-xs">
          Koji
        </p>
        <p className="mt-0.5 font-display text-sm leading-tight font-extrabold break-words sm:text-lg">
          {koji?.name ?? 'Belum diumumkan'}
        </p>
        <p className="mt-0.5 text-[0.6875rem] leading-tight font-bold break-words sm:text-xs">
          {koji?.major ?? (koji ? 'Program studi belum diumumkan' : 'Foto belum tersedia')}
        </p>
        {koji && !koji.portrait && (
          <p className="mt-0.5 text-[0.6875rem] leading-tight text-muted">Foto belum tersedia</p>
        )}
      </figcaption>
    </figure>
  )
}

export function SojiList({ members, sampleNote }: { members?: readonly Delegate[]; sampleNote?: string }) {
  return (
    <section aria-labelledby="soji-heading" className="paper p-5 sm:p-6">
      <h2 id="soji-heading" className="font-display text-xl leading-snug font-extrabold">
        Soji <span className="text-base font-bold text-violet-deep">(Sobat Jumanji)</span>
      </h2>
      {sampleNote && <p className="mt-1 text-xs font-medium text-muted">{sampleNote}</p>}
      {members?.length ? (
        <div
          role="region"
          aria-label="Anggota Soji"
          tabIndex={0}
          className="mt-3 max-h-48 overflow-y-auto border-t border-ink/15 px-1 [scrollbar-gutter:stable]"
        >
          <ul className="divide-y divide-dashed divide-ink/20">
            {members.map(({ name, major, portrait }) => (
              <li key={name} className="flex items-center gap-3 py-3">
                {portrait ? (
                  <Image src={portrait} alt="" width={48} height={48} unoptimized className="size-12 shrink-0 rounded-xl border-2 border-ink object-contain" />
                ) : (
                  <PersonPlaceholder className="size-12 rounded-xl border-2 border-ink bg-violet-soft text-violet-deep shadow-[2px_2px_0_var(--ink)]" />
                )}
                <div className="min-w-0 break-words">
                  <p className="text-sm font-extrabold text-ink">{name}</p>
                  <p className="text-xs font-medium text-muted">{major ?? 'Program studi belum diumumkan'}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <p className="mt-2 text-sm font-medium text-muted">Daftar Soji belum diumumkan.</p>
      )}
    </section>
  )
}

function PersonPlaceholder({ className, iconClassName = 'size-6' }: { className: string; iconClassName?: string }) {
  return (
    <span aria-hidden="true" className={cn('grid shrink-0 place-items-center', className)}>
      <svg viewBox="0 0 24 24" className={iconClassName} fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
        <circle cx="12" cy="8" r="3" />
        <path d="M5 20v-1a7 7 0 0 1 14 0v1" />
      </svg>
    </span>
  )
}
