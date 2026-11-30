/**
 * @module src/app/api/auth/me/route
 * @description Returns the current authenticated user's sanitized session profile.
 */

import { getSessionUser } from '@/lib/auth';
import { ok } from '@/lib/api-response';

/** GET /api/auth/me | Optional Auth | Returns { user } or { user: null } | 200 */
export async function GET() {
  const user = await getSessionUser();
  return ok({ user });
}
