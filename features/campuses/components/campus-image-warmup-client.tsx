'use client'

import { useEffect } from 'react'

const kojiImage = '/delegations/unair-koji-sample.webp'

export function CampusSojiImageWarmup() {
  useEffect(() => {
    let cancelled = false
    const queue = [kojiImage]
    const queued = new Set(queue)
    let next = 0
    let active = 0

    const loadNext = () => {
      while (!cancelled && active < 3 && next < queue.length) {
        const image = new window.Image()
        const src = queue[next++]
        active += 1
        let settled = false
        const finish = () => {
          if (settled) return
          settled = true
          active -= 1
          void image.decode().catch(() => {}).finally(loadNext)
        }
        image.fetchPriority = 'low'
        image.decoding = 'async'
        image.onload = finish
        image.onerror = finish
        image.src = src
        if (image.complete) finish()
      }
    }

    void fetch('/api/campus-images')
      .then((response) => response.ok ? response.json() as Promise<{ urls?: unknown }> : null)
      .then((payload) => {
        if (cancelled || !Array.isArray(payload?.urls)) return
        for (const url of payload.urls) {
          if (
            typeof url === 'string' &&
            /^\/api\/soji-photo\/[0-9a-f-]+\?v=\d+$/i.test(url) &&
            !queued.has(url)
          ) {
            queued.add(url)
            queue.push(url)
          }
        }
        loadNext()
      })
      .catch(() => {})

    loadNext()
    return () => { cancelled = true }
  }, [])

  return null
}
