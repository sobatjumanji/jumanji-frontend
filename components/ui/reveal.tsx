'use client'

import { motion } from 'motion/react'
import type { ReactNode } from 'react'
import { usePrefersReducedMotion } from '@/lib/use-prefers-reduced-motion'

export function Reveal({
  children,
  delay = 0,
  className,
  amount = 0.18,
}: {
  children: ReactNode
  delay?: number
  className?: string
  amount?: number
}) {
  const reduce = usePrefersReducedMotion()

  // Reduced motion gets the final layout immediately: no hidden initial state,
  // no observer, nothing to wait for.
  if (reduce) {
    return <div className={className}>{children}</div>
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  )
}
