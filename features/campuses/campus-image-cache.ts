'use client'

const MAX_PINNED_IMAGES = 32

const loadedUrls = new Set<string>()
const pinnedImages = new Map<string, HTMLImageElement>()
const warmedSlugs = new Set<string>()

type NavigatorWithConnection = Navigator & {
  connection?: {
    saveData?: boolean
  }
}

export function isCampusImageLoaded(src: string | null | undefined) {
  return Boolean(src) && loadedUrls.has(src!)
}

export function markCampusImageLoaded(src: string) {
  loadedUrls.add(src)
}

function pinImage(src: string, image: HTMLImageElement) {
  if (pinnedImages.has(src)) pinnedImages.delete(src)
  pinnedImages.set(src, image)
  while (pinnedImages.size > MAX_PINNED_IMAGES) {
    const oldest = pinnedImages.keys().next().value
    if (!oldest) break
    pinnedImages.delete(oldest)
  }
}

export function warmCampusImageUrl(src: string) {
  if (typeof window === 'undefined' || !src) return
  if (loadedUrls.has(src) || pinnedImages.has(src)) return

  const img = new window.Image()
  img.decoding = 'async'
  pinImage(src, img)

  const finish = () => {
    loadedUrls.add(src)
  }

  img.onload = () => {
    if (typeof img.decode === 'function') {
      void img.decode().then(finish, finish)
    } else {
      finish()
    }
  }
  img.onerror = () => {
    pinnedImages.delete(src)
  }
  img.src = src
  if (img.complete && img.naturalWidth > 0) finish()
}

export function warmCampusAssets(slug: string, logo?: string | null) {
  if (typeof window === 'undefined') return
  if ((navigator as NavigatorWithConnection).connection?.saveData) return

  if (logo) {
    warmCampusImageUrl(logo.replace(/\.webp$/, '-detail.webp'))
  }

  if (warmedSlugs.has(slug)) return
  warmedSlugs.add(slug)

  void fetch(`/api/campus-images?slug=${encodeURIComponent(slug)}`)
    .then((response) => (response.ok ? (response.json() as Promise<{ urls?: unknown }>) : null))
    .then((payload) => {
      if (!Array.isArray(payload?.urls)) return
      for (const url of payload.urls) {
        if (
          typeof url === 'string' &&
          /^\/api\/(?:koji|soji)-photo\/[0-9a-f-]+\?v=\d+$/i.test(url)
        ) {
          warmCampusImageUrl(url)
        }
      }
    })
    .catch(() => {
      warmedSlugs.delete(slug)
    })
}
