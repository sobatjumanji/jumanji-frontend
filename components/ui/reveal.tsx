'use client'

import { type CSSProperties, type ReactNode, useEffect, useRef, useState } from 'react'
import { usePrefersReducedMotion } from '@/lib/use-prefers-reduced-motion'
import { cn } from '@/lib/utils'

type RevealEntry = (visible: boolean) => void

// Share one IntersectionObserver per threshold bucket across the whole page so
// dozens of reveals never spin up redundant observers.
const observers = new Map<number, { io: IntersectionObserver; listeners: Map<Element, RevealEntry> }>()

function observeOnce(element: Element, amount: number, onReveal: RevealEntry) {
  let bucket = observers.get(amount)
  if (!bucket) {
    const listeners = new Map<Element, RevealEntry>()
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue
          const notify = listeners.get(entry.target)
          if (notify) {
            listeners.delete(entry.target)
            io.unobserve(entry.target)
            notify(true)
          }
        }
      },
      { threshold: amount, rootMargin: '0px 0px -24px 0px' },
    )
    bucket = { io, listeners }
    observers.set(amount, bucket)
  }

  bucket.listeners.set(element, onReveal)
  bucket.io.observe(element)

  return () => {
    bucket.listeners.delete(element)
    bucket.io.unobserve(element)
  }
}

export function Reveal({
  children,
  delay = 0,
  className,
  amount = 0.14,
}: {
  children: ReactNode
  delay?: number
  className?: string
  amount?: number
}) {
  const reduce = usePrefersReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<'idle' | 'hidden' | 'shown'>('idle')

  useEffect(() => {
    if (reduce) return
    const node = ref.current
    if (!node || !('IntersectionObserver' in window)) {
      setState('shown')
      return
    }

    // If the element is already in or above the viewport on mount, show it
    // immediately without hiding it first.
    const rect = node.getBoundingClientRect()
    if (rect.top < window.innerHeight * 0.94) {
      setState('shown')
      return
    }

    setState('hidden')
    return observeOnce(node, amount, () => setState('shown'))
  }, [reduce, amount])

  // Reduced motion gets the final layout immediately: no hidden initial state,
  // no observer, nothing to wait for.
  if (reduce) {
    return <div className={className}>{children}</div>
  }

  return (
    <div
      ref={ref}
      data-reveal={state}
      style={delay > 0 ? ({ '--reveal-delay': `${delay}s` } as CSSProperties) : undefined}
      className={cn('reveal', className)}
    >
      {children}
    </div>
  )
}
