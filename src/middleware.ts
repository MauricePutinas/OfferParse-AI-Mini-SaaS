import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Routes that require an authenticated session. The middleware only checks for
// the presence of the session cookie (fast, edge-safe); cryptographic
// verification happens server-side via getCurrentUser().
const PROTECTED_PREFIXES = ['/dashboard', '/parse', '/history', '/billing', '/admin'];

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const isProtected = PROTECTED_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`),
  );
  if (!isProtected) return NextResponse.next();

  const session = req.cookies.get('op_session')?.value;
  if (!session) {
    const url = req.nextUrl.clone();
    url.pathname = '/login';
    url.searchParams.set('next', pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/parse/:path*',
    '/history/:path*',
    '/billing/:path*',
    '/admin/:path*',
  ],
};
