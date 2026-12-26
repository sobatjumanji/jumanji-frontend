'use client'

import type { ReactNode } from 'react'
import { MotionScope } from '@/components/ui/motion-scope'

export function HomeMotion({ children }: { children: ReactNode }) {
  return <MotionScope>{children}</MotionScope>
}
