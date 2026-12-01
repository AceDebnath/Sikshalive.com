/**
 * @module src/middleware
 * @description Next.js Edge Middleware enforcing RBAC on /dashboard, /learn/*, /certificates/*, and /admin/*.
 * @security First line of defense against privilege escalation (paired with API requireAdmin() checks).
 */

import { NextResponse, type NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const SESSION_COOKIE_NAME = 'sikshalive_session';
const MUTATING_METHODS = new Set(['POST', 'PUT', 'PATCH', 'DELETE']);

function getSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (process.env.NODE_ENV === 'production') {
    if (!secret || secret.length < 32 || secret.startsWith('dev-only')) {
      throw new Error('JWT_SECRET must be configured in production.');
    }
  }
  return new TextEncoder().encode(
    secret || 'dev-only-sikshalive-jwt-secret-change-in-production-2026'
  );
}

function isSameOriginMutation(request: NextRequest): boolean {
  const origin = request.headers.get('origin');
  if (!origin) return true;
  try {
    const originHost = new URL(origin).host.toLowerCase();
    const expectedHosts = [
      request.headers.get('x-forwarded-host'),
      request.headers.get('host'),
      request.nextUrl.host
    ]
      .filter((h): h is string => Boolean(h))
      .map((h) => h.split(',')[0].trim().toLowerCase());

    const appUrl = process.env.NEXT_PUBLIC_APP_URL;
    if (appUrl) {
      try {
        expectedHosts.push(new URL(appUrl).host.toLowerCase());
      } catch {
        // ignore invalid env fallback
      }
    }
    return expectedHosts.includes(originHost);
  } catch {
    return false;
  }
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname.startsWith('/api/') && MUTATING_METHODS.has(request.method)) {
    if (!isSameOriginMutation(request)) {
      return NextResponse.json(
        { success: false, error: { code: 'CSRF_ORIGIN_MISMATCH', message: 'Cross-origin mutation blocked.' } },
        { status: 403 }
      );
    }
    return NextResponse.next();
  }

  const isAdminRoute = pathname.startsWith('/admin');
  const isProtectedStudentRoute =
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/learn') ||
    pathname.startsWith('/certificates');

  if (!isAdminRoute && !isProtectedStudentRoute) {
    return NextResponse.next();
  }

  const token = request.cookies.get(SESSION_COOKIE_NAME)?.value;
  if (!token) {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  try {
    const { payload } = await jwtVerify(token, getSecret(), {
      issuer: 'sikshalive',
      audience: 'sikshalive-web'
    });
    if (isAdminRoute && payload.role !== 'ADMIN') {
      return NextResponse.redirect(new URL('/dashboard', request.url));
    }
    return NextResponse.next();
  } catch {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }
}

export const config = {
  matcher: ['/dashboard/:path*', '/learn/:path*', '/certificates/:path*', '/admin/:path*', '/api/:path*']
};
