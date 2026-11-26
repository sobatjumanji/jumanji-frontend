import type { ReactNode } from 'react'
import { Sparkle } from '@/components/ui/stickers'
import { cn } from '@/lib/utils'

type SectionHeadingProps = {
  index?: string
  eyebrow?: string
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
        {eyebrow ? (
          <span className="label label--violet">
            <Sparkle className="h-2.5 w-2.5" />
            {index ? `${index} · ` : null}{eyebrow}
          </span>
        ) : null}
        <h2 className={cn('max-w-[20ch] font-display text-[clamp(2rem,5.4vw,3.6rem)] leading-[0.95] font-extrabold text-ink', eyebrow && 'mt-4')}>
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
