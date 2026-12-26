'use client'

import { type PointerEvent, type ReactNode, useEffect, useRef } from 'react'
import { usePrefersReducedMotion } from '@/lib/use-prefers-reduced-motion'

const STIFFNESS = 140
const DAMPING = 18
const EPSILON = 0.002

/**
 * Subtle pointer-reactive depth wrapper for the hero supernova stage.
 * Uses an on-demand damped spring that stops completely once settled (0% idle CPU)
 * and only activates on fine mouse pointers when reduced motion is off.
 */
export function HeroStage({
  children,
  className,
}: {
  children: ReactNode
  className?: string
}) {
  const reduce = usePrefersReducedMotion()
  const ref = useRef<HTMLDivElement>(null)
  const spring = useRef({
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    tx: 0,
    ty: 0,
    frame: 0,
    last: 0,
  })

  useEffect(() => {
    const state = spring.current
    return () => {
      if (state.frame) cancelAnimationFrame(state.frame)
    }
  }, [])

  const kick = () => {
    const state = spring.current
    if (state.frame) return
    state.last = performance.now()

    const tick = (now: number) => {
      const node = ref.current
      if (!node) {
        state.frame = 0
        return
      }

      const dt = Math.min((now - state.last) / 1000, 0.05)
      state.last = now

      const ax = (state.tx - state.x) * STIFFNESS - state.vx * DAMPING
      const ay = (state.ty - state.y) * STIFFNESS - state.vy * DAMPING
      state.vx += ax * dt
      state.vy += ay * dt
      state.x += state.vx * dt
      state.y += state.vy * dt

      const settled =
        Math.abs(state.tx - state.x) < EPSILON &&
        Math.abs(state.ty - state.y) < EPSILON &&
        Math.abs(state.vx) < EPSILON &&
        Math.abs(state.vy) < EPSILON

      if (settled) {
        state.x = state.tx
        state.y = state.ty
        state.vx = 0
        state.vy = 0
        state.frame = 0
      }

      node.style.setProperty('--px', state.x.toFixed(4))
      node.style.setProperty('--py', state.y.toFixed(4))

      if (!settled) {
        state.frame = requestAnimationFrame(tick)
      }
    }

    state.frame = requestAnimationFrame(tick)
  }

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reduce || event.pointerType !== 'mouse') return
    const rect = event.currentTarget.getBoundingClientRect()
    const nx = ((event.clientX - rect.left) / rect.width - 0.5) * 2
    const ny = ((event.clientY - rect.top) / rect.height - 0.5) * 2
    spring.current.tx = Math.max(-1, Math.min(1, nx))
    spring.current.ty = Math.max(-1, Math.min(1, ny))
    kick()
  }

  const onPointerLeave = () => {
    spring.current.tx = 0
    spring.current.ty = 0
    if (!reduce) kick()
  }

  return (
    <div
      ref={ref}
      data-motion-zone
      className={className}
      onPointerMove={onPointerMove}
      onPointerLeave={onPointerLeave}
    >
      {children}
    </div>
  )
}
