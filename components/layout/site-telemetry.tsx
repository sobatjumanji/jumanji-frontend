'use client'

import { usePathname } from 'next/navigation'
import { Analytics } from '@vercel/analytics/next'
import { SpeedInsights } from '@vercel/speed-insights/next'

const privateRoute = /^\/(?:merchandise\/order|admin-merchandise)(?:\/|$)/

function filter<T extends { url: string }>(event: T): T | null {
  return privateRoute.test(new URL(event.url, window.location.origin).pathname) ? null : event
}

export function SiteTelemetry() {
  const path = usePathname()
  if (privateRoute.test(path)) return null
  return <><Analytics beforeSend={filter} /><SpeedInsights beforeSend={filter} /></>
}
