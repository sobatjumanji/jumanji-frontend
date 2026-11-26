import type { SVGProps } from 'react'

type StickerProps = SVGProps<SVGSVGElement> & {
  color?: string
  stroke?: string
}

const ink = '#1a0f38'

export function Sparkle({ color = 'currentColor', className, ...props }: StickerProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false" {...props}>
      <path
        d="M12 0.8C13.1 7.4 16.6 10.9 23.2 12C16.6 13.1 13.1 16.6 12 23.2C10.9 16.6 7.4 13.1 0.8 12C7.4 10.9 10.9 7.4 12 0.8Z"
        fill={color}
        stroke={ink}
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function StarBurst({ color = '#FF3E9D', className, ...props }: StickerProps) {
  return (
    <svg viewBox="0 0 32 32" className={className} aria-hidden="true" focusable="false" {...props}>
      <path
        d="M16 1.5 19.3 10.9 28.5 8.2 22.6 16 30.5 21.2 20.7 22.1 21.8 31.5 16 24.1 10.2 31.5 11.3 22.1 1.5 21.2 9.4 16 3.5 8.2 12.7 10.9Z"
        fill={color}
        stroke={ink}
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
    </svg>
  )
}

// An 8-spike explosion with a star core. Points are computed once so the
// hand-cut irregularity stays identical on the server and the client.
const novaSpikes = [30, 19, 26, 16, 29, 18, 25, 20]
const novaPoints = Array.from({ length: 16 }, (_, index) => {
  const angle = (Math.PI / 8) * index - Math.PI / 2
  const spike = Math.floor(index / 2)
  const radius = index % 2 === 0 ? novaSpikes[spike] : 9.5 + (spike % 3)
  return `${(32 + Math.cos(angle) * radius).toFixed(2)},${(32 + Math.sin(angle) * radius).toFixed(2)}`
}).join(' ')

export function NovaBurst({ color = '#FF3EA5', className, ...props }: StickerProps) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false" {...props}>
      <polygon
        points={novaPoints}
        fill={color}
        stroke={ink}
        strokeWidth="2.2"
        strokeLinejoin="round"
      />
      <path
        d="M32 21c1 5.6 3.4 8 9 9-5.6 1-8 3.4-9 9-1-5.6-3.4-8-9-9 5.6-1 8-3.4 9-9Z"
        fill="#fff"
        stroke={ink}
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function Planet({ color = '#37CEE0', className, ...props }: StickerProps) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false" {...props}>
      <circle cx="32" cy="32" r="17" fill={color} stroke={ink} strokeWidth="3" />
      <path
        d="M9 40c-3.5-2-4.5-4-3-6 4-5 17-6 30-2s22 11 18 16c-2 3-8 3-15 1"
        fill="none"
        stroke={ink}
        strokeWidth="3"
        strokeLinecap="round"
      />
      <circle cx="25" cy="26" r="4" fill="#fff" opacity="0.55" />
      <circle cx="39" cy="38" r="3" fill="#fff" opacity="0.35" />
    </svg>
  )
}

export function Pin({ color = '#FF3E9D', className, ...props }: StickerProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false" {...props}>
      <path
        d="M12 22s7.5-6.2 7.5-12A7.5 7.5 0 0 0 4.5 10c0 5.8 7.5 12 7.5 12Z"
        fill={color}
        stroke={ink}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="12" cy="10" r="2.6" fill="#fff" stroke={ink} strokeWidth="1.6" />
    </svg>
  )
}

export function ArrowDoodle({ className, ...props }: StickerProps) {
  return (
    <svg viewBox="0 0 64 32" className={className} aria-hidden="true" focusable="false" {...props}>
      <path
        d="M4 22c12-9 25-11 38-8 5 1 9 3 14 6"
        fill="none"
        stroke={ink}
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path
        d="M48 12c4 3 6 5 8 8-3 1-6 2-10 2"
        fill="none"
        stroke={ink}
        strokeWidth="3.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export function TicketIcon({ color = 'currentColor', className, ...props }: StickerProps) {
  return (
    <svg viewBox="0 0 32 24" className={className} aria-hidden="true" focusable="false" {...props}>
      <path
        d="M4 4h24v5a3 3 0 0 0 0 6v5H4v-5a3 3 0 0 0 0-6V4Z"
        fill={color}
        stroke={ink}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path d="M16 4v16" stroke={ink} strokeWidth="1.6" strokeDasharray="2 3" />
    </svg>
  )
}

export function Squiggle({ color = '#6C3BFF', className, ...props }: StickerProps) {
  return (
    <svg viewBox="0 0 120 24" className={className} aria-hidden="true" focusable="false" {...props}>
      <path
        d="M3 15c8-10 15-10 22 0s14 10 21 0 15-10 22 0 14 10 21 0 15-10 28 0"
        fill="none"
        stroke={color}
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function Barcode({ className, ...props }: StickerProps) {
  const bars = [3, 1, 2, 4, 1, 3, 2, 1, 4, 2, 3, 1, 2, 4, 1, 2, 3, 1]
  return (
    <svg viewBox="0 0 72 24" className={className} aria-hidden="true" focusable="false" {...props}>
      {bars.map((w, i) => (
        <rect
          key={i}
          x={i * 4}
          y="0"
          width={w > 3 ? 2.2 : 1.4}
          height="24"
          fill={ink}
          opacity={i % 3 === 0 ? 0.9 : 0.65}
        />
      ))}
    </svg>
  )
}
