import { NextResponse, type NextRequest } from 'next/server'

const teaserPath = '/segera-hadir'

export function proxy(request: NextRequest) {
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
    '/((?!admin-foto(?:/|$)|upload-foto(?:/|$)|api/photo-portal(?:/|$)|_next(?:/|$)|brand(?:/|$)|logos(?:/|$)|delegations(?:/|$)|icon\\.svg$|favicon\\.ico$).*)',
  ],
}
