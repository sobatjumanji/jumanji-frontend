import type { ReactNode } from 'react'
import { cn } from '@/lib/utils'

type SectionHeadingProps = {
  index: string
  eyebrow: string
  title: ReactNode
  note?: ReactNode
  className?: string
}

export function SectionHeading({
  index,
  eyebrow,
  title,
  note,
  className,
}: SectionHeadingProps) {
  return (
    <div className={cn('flex flex-col gap-4 md:flex-row md:items-end md:justify-between', className)}>
      <div>
        <span className="label label--violet">
          {index} · {eyebrow}
        </span>
        <h2 className="mt-4 max-w-[20ch] font-display text-[clamp(2rem,5.4vw,3.6rem)] leading-[0.95] font-extrabold text-ink">
          {title}
        </h2>
      </div>
      {note ? (
        <p className="max-w-[22rem] text-sm leading-relaxed font-medium text-muted md:text-right">
          {note}
        </p>
      ) : null}
    </div>
  )
}
