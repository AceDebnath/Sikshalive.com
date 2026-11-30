/**
 * @module src/app/api/auth/register/route
 * @description Self-service student account creation endpoint.
 */

import { registerSchema } from '@/validations/auth.schema';
import { registerStudent } from '@/services/auth.service';
import { setSessionCookie } from '@/lib/auth';
import { assertRateLimit, getClientIp } from '@/lib/rate-limit';
import { created, handleApiError } from '@/lib/api-response';

/** POST /api/auth/register | Public (Rate-Limited) | Body: { fullName, email, password } | 201, 400, 409, 429 */
export async function POST(request: Request) {
  try {
    assertRateLimit(`register:${getClientIp(request)}`, 5, 60_000);
    const body = registerSchema.parse(await request.json());
    const user = await registerStudent(body);
    await setSessionCookie(user);
    return created({ user, redirectTo: '/dashboard' });
  } catch (err) {
    return handleApiError(err);
  }
}
