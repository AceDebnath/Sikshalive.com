/**
 * @module src/app/api/auth/login/route
 * @description Unified email/password sign-in endpoint with rate limiting and role-based redirect.
 * @security Rate-limited to 10 attempts per minute per IP.
 */

import { loginSchema } from '@/validations/auth.schema';
import { authenticateUser } from '@/services/auth.service';
import { setSessionCookie } from '@/lib/auth';
import { assertRateLimit, getClientIp } from '@/lib/rate-limit';
import { ok, handleApiError } from '@/lib/api-response';

/** POST /api/auth/login | Public (Rate-Limited) | Body: { email, password } | 200, 400, 401, 429 */
export async function POST(request: Request) {
  try {
    assertRateLimit(`login:${getClientIp(request)}`, 10, 60_000);
    const body = loginSchema.parse(await request.json());
    const user = await authenticateUser(body);
    await setSessionCookie(user);
    return ok({ user, redirectTo: user.role === 'ADMIN' ? '/admin' : '/dashboard' });
  } catch (err) {
    return handleApiError(err);
  }
}
