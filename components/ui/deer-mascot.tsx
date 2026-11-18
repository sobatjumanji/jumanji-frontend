'use client'

import {
  motion,
  useInView,
  useMotionValue,
  useSpring,
} from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
import { usePrefersReducedMotion } from '@/lib/use-prefers-reduced-motion'

const INK = '#1A0F38'
const CREAM = '#FFF7FF'
const HORN = '#B48CFF'
const PINK = '#FF9EC9'
const VIOLET = '#6B3BF0'
const STAR = '#FFD9EF'

const antlers = [
  'M124 118 C118 96 112 78 100 60 C94 50 86 42 76 36',
  'M112 92 C102 86 92 80 82 70',
  'M100 60 C90 54 80 50 70 40',
  'M108 78 C118 68 124 58 128 46',
  'M196 118 C202 96 208 78 220 60 C226 50 234 42 244 36',
  'M208 92 C218 86 228 80 238 70',
  'M220 60 C230 54 240 50 250 40',
  'M212 78 C202 68 196 58 192 46',
]

const antlerTips: Array<[number, number]> = [
  [76, 36],
  [82, 70],
  [70, 40],
  [128, 46],
  [244, 36],
  [238, 70],
  [250, 40],
  [192, 46],
]

export function DeerMascot({
  className,
  interactive = true,
}: {
  className?: string
  interactive?: boolean
}) {
  const svgRef = useRef<SVGSVGElement>(null)
  const inView = useInView(svgRef, { amount: 0.2 })
  const reduce = usePrefersReducedMotion()
  const [blink, setBlink] = useState(false)
  const [hover, setHover] = useState(false)

  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const pupilX = useSpring(rawX, { stiffness: 320, damping: 22 })
  const pupilY = useSpring(rawY, { stiffness: 320, damping: 22 })

  useEffect(() => {
    if (!interactive || reduce || !inView) {
      rawX.set(0)
      rawY.set(0)
      return
    }

    const onMove = (event: PointerEvent) => {
      const element = svgRef.current
      if (!element) return
      const rect = element.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      const dx = (event.clientX - (rect.left + rect.width / 2)) / (rect.width / 2)
      const dy = (event.clientY - (rect.top + rect.height / 2)) / (rect.height / 2)
      rawX.set(Math.max(-1, Math.min(1, dx)) * 4.2)
      rawY.set(Math.max(-1, Math.min(1, dy)) * 3.4)
    }

    window.addEventListener('pointermove', onMove)
    return () => window.removeEventListener('pointermove', onMove)
  }, [interactive, reduce, inView, rawX, rawY])

  useEffect(() => {
    if (reduce || !inView) return

    let cancelled = false
    let timer = 0
    const timers: number[] = []

    const doBlink = () => {
      setBlink(true)
      timers.push(window.setTimeout(() => setBlink(false), 130))
    }

    const schedule = () => {
      timer = window.setTimeout(() => {
        if (cancelled) return
        doBlink()
        if (Math.random() < 0.25) timers.push(window.setTimeout(doBlink, 300))
        schedule()
      }, 3200 + Math.random() * 2600)
    }

    schedule()

    return () => {
      cancelled = true
      window.clearTimeout(timer)
      timers.forEach(window.clearTimeout)
      setBlink(false)
    }
  }, [reduce, inView])

  return (
    <div
      className={cn('relative', className)}
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
    >
      <svg
        ref={svgRef}
        viewBox="0 0 320 320"
        role="img"
        aria-label="Maskot rusa Supernova"
        className="h-full w-full overflow-visible"
      >
        <defs>
          <filter id="deer-soft" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="6" stdDeviation="0" floodColor={INK} floodOpacity="0.16" />
          </filter>
        </defs>

        {/* antlers */}
        <g strokeLinecap="round" strokeLinejoin="round" fill="none">
          {antlers.map((d, index) => (
            <path key={`ink-${index}`} d={d} stroke={INK} strokeWidth="15" />
          ))}
          {antlers.map((d, index) => (
            <path key={`gold-${index}`} d={d} stroke={HORN} strokeWidth="7.5" />
          ))}
        </g>
        {antlerTips.map(([cx, cy], index) => (
          <circle key={index} cx={cx} cy={cy} r="3.2" fill={HORN} stroke={INK} strokeWidth="2" />
        ))}

        {/* ears */}
        <motion.g
          animate={hover && !reduce ? { rotate: [0, -5, 4, 0] } : { rotate: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          style={{ transformBox: 'fill-box', transformOrigin: '100% 100%' }}
        >
          <path
            d="M100 152 C78 134 54 134 48 150 C42 166 62 184 96 188 Z"
            fill={CREAM}
            stroke={INK}
            strokeWidth="5.5"
            strokeLinejoin="round"
          />
          <path
            d="M96 158 C80 146 64 146 60 154 C56 162 70 172 94 176 Z"
            fill={PINK}
            opacity="0.85"
          />
        </motion.g>
        <motion.g
          animate={hover && !reduce ? { rotate: [0, 5, -4, 0] } : { rotate: 0 }}
          transition={{ duration: 0.5, ease: 'easeOut' }}
          style={{ transformBox: 'fill-box', transformOrigin: '0% 100%' }}
        >
          <path
            d="M220 152 C242 134 266 134 272 150 C278 166 258 184 224 188 Z"
            fill={CREAM}
            stroke={INK}
            strokeWidth="5.5"
            strokeLinejoin="round"
          />
          <path
            d="M224 158 C240 146 256 146 260 154 C264 162 250 172 226 176 Z"
            fill={PINK}
            opacity="0.85"
          />
        </motion.g>

        {/* head */}
        <path
          d="M96 162 C96 124 122 106 160 106 C198 106 224 124 224 162 L224 206 C224 246 198 268 160 268 C122 268 96 246 96 206 Z"
          fill={CREAM}
          stroke={INK}
          strokeWidth="6"
          strokeLinejoin="round"
        />

        {/* forehead star */}
        <motion.path
          d="M160 131 C161.6 138.4 165.2 142 172.6 143.6 C165.2 145.2 161.6 148.8 160 156.2 C158.4 148.8 154.8 145.2 147.4 143.6 C154.8 142 158.4 138.4 160 131 Z"
          fill={STAR}
          stroke={INK}
          strokeWidth="2.4"
          strokeLinejoin="round"
          animate={hover && !reduce ? { scale: [1, 1.18, 1] } : { scale: 1 }}
          transition={{ duration: 0.45 }}
          style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        />

        {/* eyes */}
        {[
          { cx: 132, cy: 186, origin: '132px 186px' },
          { cx: 188, cy: 186, origin: '188px 186px' },
        ].map((eye) => (
          <motion.g
            key={eye.cx}
            animate={{ scaleY: blink ? 0.12 : 1 }}
            transition={{ duration: 0.09, ease: 'easeOut' }}
            style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
          >
            <circle cx={eye.cx} cy={eye.cy} r="16.5" fill="#FFFFFF" stroke={INK} strokeWidth="4" />
            <motion.g style={{ x: pupilX, y: pupilY }}>
              <circle cx={eye.cx} cy={eye.cy} r="7.4" fill={INK} />
              <circle cx={eye.cx - 2.6} cy={eye.cy - 2.8} r="2.5" fill="#FFFFFF" />
            </motion.g>
          </motion.g>
        ))}

        {/* blush */}
        <circle cx="114" cy="222" r="10" fill="#FF3E9D" opacity="0.26" />
        <circle cx="206" cy="222" r="10" fill="#FF3E9D" opacity="0.26" />

        {/* muzzle */}
        <ellipse cx="160" cy="226" rx="36" ry="27" fill="#F4EBFF" stroke={INK} strokeWidth="4" />
        <path
          d="M147 214 Q160 206 173 214 Q175 225 160 231 Q145 225 147 214 Z"
          fill={INK}
        />
        <path
          d="M160 231 V239 M160 239 Q151 247 145 240 M160 239 Q169 247 175 240"
          fill="none"
          stroke={INK}
          strokeWidth="3.2"
          strokeLinecap="round"
        />

        {/* hair tuft */}
        <path d="M150 109 Q160 98 170 109" fill="none" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />

        {/* scarf */}
        <path
          d="M124 258 Q160 274 196 258 L196 282 Q160 298 124 282 Z"
          fill={VIOLET}
          stroke={INK}
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
        <path
          d="M160 276 C161.1 281 163.4 283.3 168.4 284.4 C163.4 285.5 161.1 287.8 160 292.8 C158.9 287.8 156.6 285.5 151.6 284.4 C156.6 283.3 158.9 281 160 276 Z"
          fill={STAR}
          stroke={INK}
          strokeWidth="2"
        />
      </svg>

      <span
        aria-hidden="true"
        className="anim-twinkle absolute -top-2 right-4 h-4 w-4 text-pearl"
      >
        <svg viewBox="0 0 24 24" fill="none">
          <path
            d="M12 1C13 7.4 16.6 11 23 12C16.6 13 13 16.6 12 23C11 16.6 7.4 13 1 12C7.4 11 11 7.4 12 1Z"
            fill="currentColor"
            stroke="#1A0F38"
            strokeWidth="1.4"
          />
        </svg>
      </span>
    </div>
  )
}
