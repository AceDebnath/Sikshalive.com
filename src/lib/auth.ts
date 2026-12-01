/**
 * @module src/lib/auth
 * @description Password hashing (bcrypt cost 12), HTTP-only JWT session management, and RBAC guards.
 * @security Uses HS256 JWT stored in an HTTP-only SameSite=Lax cookie. User identity is always
 * derived from the signed cookie—never from request bodies or query parameters.
 * @related src/middleware.ts, src/services/auth.service.ts
 */

import bcrypt from 'bcryptjs';
import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';
import { prisma } from '@/lib/prisma';
import { AppError } from '@/lib/api-response';
import type { SessionUser, UserRole } from '@/types/domain';

export const SESSION_COOKIE_NAME = 'sikshalive_session';
const SESSION_MAX_AGE_SEC = 60 * 60 * 24 * 7; // 7 days
const JWT_ISSUER = 'sikshalive';
const JWT_AUDIENCE = 'sikshalive-web';

function getJwtSecretBytes(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (process.env.NODE_ENV === 'production') {
    if (!secret || secret.length < 32 || secret.startsWith('dev-only')) {
      throw new Error('JWT_SECRET must be set to a strong >=32-character secret in production.');
    }
  }
  return new TextEncoder().encode(
    secret || 'dev-only-sikshalive-jwt-secret-change-in-production-2026'
  );
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 12);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export async function signSessionToken(user: SessionUser): Promise<string> {
  return new SignJWT({
    email: user.email,
    fullName: user.fullName,
    role: user.role,
    tokenVersion: user.tokenVersion ?? 0
  })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuer(JWT_ISSUER)
    .setAudience(JWT_AUDIENCE)
    .setSubject(user.userId)
    .setIssuedAt()
    .setExpirationTime(`${SESSION_MAX_AGE_SEC}s`)
    .sign(getJwtSecretBytes());
}

export async function verifySessionToken(token: string): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecretBytes(), {
      issuer: JWT_ISSUER,
      audience: JWT_AUDIENCE
    });
    if (
      !payload.sub ||
      (payload.role !== 'ADMIN' && payload.role !== 'STUDENT') ||
      typeof payload.email !== 'string'
    ) {
      return null;
    }
    return {
      userId: payload.sub,
      email: payload.email,
      fullName: typeof payload.fullName === 'string' ? payload.fullName : '',
      role: payload.role as UserRole,
      tokenVersion: typeof payload.tokenVersion === 'number' ? payload.tokenVersion : 0
    };
  } catch {
    return null;
  }
}

export async function setSessionCookie(user: SessionUser): Promise<void> {
  const token = await signSessionToken(user);
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE_SEC
  });
}

export async function clearSessionCookie(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0
  });
}

export async function getSessionUser(): Promise<SessionUser | null> {
  const token = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  const parsed = await verifySessionToken(token);
  if (!parsed) return null;

  // Verify user still exists and tokenVersion matches DB so password rotation / role changes revoke old tokens immediately.
  const dbUser = await prisma.user.findUnique({
    where: { id: parsed.userId },
    select: { id: true, email: true, fullName: true, role: true, tokenVersion: true }
  });
  if (!dbUser || dbUser.tokenVersion !== (parsed.tokenVersion ?? 0)) {
    return null;
  }

  return {
    userId: dbUser.id,
    email: dbUser.email,
    fullName: dbUser.fullName,
    role: dbUser.role,
    tokenVersion: dbUser.tokenVersion
  };
}

export async function requireUser(): Promise<SessionUser> {
  const user = await getSessionUser();
  if (!user) {
    throw new AppError('Authentication required. Please sign in.', 401, 'UNAUTHORIZED');
  }
  return user;
}

export async function requireAdmin(): Promise<SessionUser> {
  const user = await requireUser();
  if (user.role !== 'ADMIN') {
    throw new AppError('Administrator privileges are required for this action.', 403, 'FORBIDDEN');
  }
  return user;
}
