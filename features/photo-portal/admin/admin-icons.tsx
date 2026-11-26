import type { ReactNode, SVGProps } from 'react'

const art = {
  camera: <><path d="M4 7h4l1.5-2h5L16 7h4a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13" r="3.5"/></>,
  lock: <><rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14.5v2"/></>,
  refresh: <><path d="M20 7v5h-5M4 17v-5h5"/><path d="M5.6 8a7 7 0 0 1 11.6-1L20 10M4 14l2.8 3A7 7 0 0 0 18.4 16"/></>,
  exit: <><path d="M10 5H5v14h5m4-11 4 4-4 4m-4-4h8"/></>,
  campus: <><path d="m3 9 9-5 9 5M4 20h16M6 10h12M7 13v4m5-4v4m5-4v4"/></>,
  clock: <><circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3 2"/></>,
  check: <path d="m5 12 4 4L19 6"/>,
  trash: <><path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v7m4-7v7"/></>,
  edit: <><path d="m14 6 4 4M4 20l5-1L20 8a1.4 1.4 0 0 0 0-2l-2-2a1.4 1.4 0 0 0-2 0L5 15l-1 5Z"/></>,
  flask: <><path d="M10 4h4m-3 0v6L5 18a1.3 1.3 0 0 0 1 2h12a1.3 1.3 0 0 0 1-2l-6-8V4M8 15h8"/></>,
  people: <><circle cx="10" cy="8" r="3"/><path d="M4 20v-2a4 4 0 0 1 4-4h4a4 4 0 0 1 4 4v2M16 5a3 3 0 0 1 0 6m2 3a4 4 0 0 1 2 4v2"/></>,
} satisfies Record<string, ReactNode>

export function AdminIcon({ name, ...props }: SVGProps<SVGSVGElement> & { name: keyof typeof art }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {art[name]}
    </svg>
  )
}
