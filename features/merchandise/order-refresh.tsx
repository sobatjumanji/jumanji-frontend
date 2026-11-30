'use client'

import { useEffect, useTransition } from 'react'
import { useRouter } from 'next/navigation'

export function OrderRefresh({ automatic }: { automatic: boolean }) {
  const router = useRouter()
  const [refreshing, startTransition] = useTransition()

  useEffect(() => {
    if (!automatic) return
    const interval = setInterval(() => {
      if (document.visibilityState === 'visible') router.refresh()
    }, 5000)
    const onVisible = () => {
      if (document.visibilityState === 'visible') router.refresh()
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      clearInterval(interval)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [automatic, router])

  return <button type="button" className="btn btn-paper" disabled={refreshing}
    onClick={() => startTransition(() => router.refresh())}>
    {refreshing ? 'Memeriksa…' : 'Perbarui status'}
  </button>
}
