import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const CANONICAL_BASE = 'https://ossama-hashim.cv/tools/policyforge';
const LEGACY_HOST = 'ms-gpo.vercel.app';
const HUB_PROXY_HEADER = 'x-hub-proxy';
const HUB_PROXY_VALUE = 'ossama-hashim-cv-hub';

export function middleware(request: NextRequest) {
  if (request.headers.get(HUB_PROXY_HEADER) === HUB_PROXY_VALUE) {
    return NextResponse.next();
  }

  const host = (request.headers.get('host') || '').split(':')[0].toLowerCase();
  if (host !== LEGACY_HOST) {
    return NextResponse.next();
  }

  const { pathname, search } = request.nextUrl;
  const suffix = pathname === '/' ? '' : pathname;
  return NextResponse.redirect(`${CANONICAL_BASE}${suffix}${search}`, 301);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
