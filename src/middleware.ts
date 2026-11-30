/**
 * @module src/middleware
 * @description Next.js Edge Middleware enforcing RBAC on /dashboard, /learn/*, /certificates/*, and /admin/*.
 * @security First line of defense against privilege escalation (paired with API requireAdmin() checks).
 */

import { NextResponse, type NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const SESSION_COOKIE_NAME = 'sikshalive_session';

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

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;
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
    const { payload } = await jwtVerify(token, getSecret());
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
  matcher: ['/dashboard/:path*', '/learn/:path*', '/certificates/:path*', '/admin/:path*']
};
