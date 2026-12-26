'use client'

import { type PointerEvent, type ReactNode, useEffect, useRef } from 'react'
import { usePrefersReducedMotion } from '@/lib/use-prefers-reduced-motion'

const STIFFNESS = 240
const DAMPING = 18
const EPSILON = 0.04

export function Magnetic({
  children,
  strength = 10,
  className,
}: {
  children: ReactNode
  strength?: number
  className?: string
}) {
  const reduce = usePrefersReducedMotion()
  const elementRef = useRef<HTMLDivElement>(null)
  const stateRef = useRef({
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
    const state = stateRef.current
    return () => {
      if (state.frame) cancelAnimationFrame(state.frame)
    }
  }, [])

  const kick = () => {
    const state = stateRef.current
    if (state.frame) return
    state.last = performance.now()

    const step = (now: number) => {
      const node = elementRef.current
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
        node.style.transform =
          state.x === 0 && state.y === 0
            ? ''
            : `translate3d(${state.x.toFixed(2)}px, ${state.y.toFixed(2)}px, 0)`
        return
      }

      node.style.transform = `translate3d(${state.x.toFixed(2)}px, ${state.y.toFixed(2)}px, 0)`
      state.frame = requestAnimationFrame(step)
    }

    state.frame = requestAnimationFrame(step)
  }

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (reduce || event.pointerType !== 'mouse') return
    const rect = event.currentTarget.getBoundingClientRect()
    const dx = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)
    const dy = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)
    stateRef.current.tx = Math.max(-1, Math.min(1, dx)) * strength
    stateRef.current.ty = Math.max(-1, Math.min(1, dy)) * strength
    kick()
  }

  const reset = () => {
    stateRef.current.tx = 0
    stateRef.current.ty = 0
    if (!reduce) kick()
  }

  return (
    <div
      ref={elementRef}
      className={className}
      onPointerMove={onPointerMove}
      onPointerLeave={reset}
    >
      {children}
    </div>
  )
}
