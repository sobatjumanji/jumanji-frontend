import type { SVGProps } from 'react'

const art = {
  photo: <><rect x="3" y="4" width="18" height="16" rx="3" /><circle cx="9" cy="9" r="1.8" /><path d="m3 17 4-4 3 3 4.5-5 6.5 6" /></>,
  person: <><circle cx="12" cy="8" r="3.2" /><path d="M5 20v-1a7 7 0 0 1 14 0v1" /></>,
  lock: <><rect x="5" y="10" width="14" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v2" /></>,
  upload: <><path d="M12 16V4m-4 4 4-4 4 4M4 15v3a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-3" /></>,
  check: <path d="m5 12 4 4L19 6" />,
  trash: <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13M10 10v7m4-7v7" />,
  campus: <><path d="m3 9 9-5 9 5v2H3V9Zm2 11h14M7 14v3m5-3v3m5-3v3" /></>,
  team: <><circle cx="9" cy="8" r="3" /><path d="M3 19v-1a6 6 0 0 1 12 0v1m1-14a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 4v1" /></>,
  help: <><circle cx="12" cy="11" r="8.5" /><path d="m8.5 18.8-5 1.8 1.5-4.7M9.5 9a2.5 2.5 0 0 1 5 0c0 1.5-2.5 2-2.5 3.5m0 3h.01" /></>,
  exit: <><path d="M11 20H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h6m0 8h10m-4-4 4 4-4 4" /></>,
  arrow: <path d="M5 12h14m-5-5 5 5-5 5" />,
  expand: <path d="m6 15 6-6 6 6" />,
  minimize: <path d="m6 9 6 6 6-6" />,
}

export function PortalIcon({ name, ...props }: SVGProps<SVGSVGElement> & { name: keyof typeof art }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>
      {art[name]}
    </svg>
  )
}
