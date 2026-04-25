import { NextResponse, type NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  // Demo mode: no auth checks, allow all traffic
  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
}
