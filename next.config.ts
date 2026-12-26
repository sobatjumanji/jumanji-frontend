import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  partialPrefetching: true,
  redirects() {
    return [
      { source: '/organisator', destination: '/panitia', permanent: true },
      { source: '/organizator', destination: '/panitia', permanent: true },
      { source: '/webinar', destination: '/', permanent: false },
    ]
  },
  async headers() {
    return ['/logos/:path*', '/brand/:path*', '/delegations/:path*', '/documentation/:path*', '/icon.svg'].map((source) => ({
      source,
      headers: [{
        key: 'Cache-Control',
        value: 'public, max-age=86400, stale-while-revalidate=604800',
      }],
    }))
  },
  images: {
    minimumCacheTTL: 3600,
  },
  turbopack: {
    rules: {
      'globals.css': {
        loaders: ['@tailwindcss/turbopack'],
        as: '*.css',
      },
    },
  },
}

export default nextConfig
