import { NextResponse, type NextRequest } from 'next/server'

const teaserPath = '/segera-hadir'

export function proxy(request: NextRequest) {
  const path = request.nextUrl.pathname
  if (/^\/(?:admin-momen|api\/momen\/admin)(?:\/|$)/.test(path)) {
    const response = NextResponse.next()
    response.headers.set('X-Robots-Tag', 'noindex, nofollow')
    response.headers.set('Cache-Control', 'private, no-store')
    response.headers.set('Referrer-Policy', 'no-referrer')
    return response
  }
  if (/^\/(?:merchandise|admin-merchandise|api\/merchandise)(?:\/|$)/.test(path)) {
    const response = NextResponse.next()
    response.headers.set('X-Robots-Tag', 'noindex, nofollow')
    if (path !== '/merchandise') {
      response.headers.set('Cache-Control', 'private, no-store')
      response.headers.set('Referrer-Policy', 'no-referrer')
    }
    return response
  }
  const comingSoon = process.env.SITE_COMING_SOON === 'true'
  const isTeaser = request.nextUrl.pathname === teaserPath
  if (comingSoon === isTeaser) return NextResponse.next()

  const target = request.nextUrl.clone()
  target.pathname = comingSoon ? teaserPath : '/'
  target.search = ''
  const response = NextResponse.redirect(target)
  response.headers.set('Cache-Control', 'no-store')
  return response
}

export const config = {
  matcher: [
    '/((?!admin-foto(?:/|$)|upload-foto(?:/|$)|api/photo-portal(?:/|$)|admin-momen(?:/|$)|api/momen/admin(?:/|$)|_next(?:/|$)|149e9513-01fa-4fb0-aad4-566afd725d1b(?:/|$)|brand(?:/|$)|logos(?:/|$)|delegations(?:/|$)|icon\\.svg$|favicon\\.ico$).*)',
  ],
}
