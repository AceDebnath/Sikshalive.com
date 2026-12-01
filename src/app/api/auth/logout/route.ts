/**
 * @module src/app/api/auth/logout/route
 * @description Clears the HTTP-only session cookie.
 */

import { clearSessionCookie } from '@/lib/auth';
import { ok } from '@/lib/api-response';

/** POST /api/auth/logout | Authenticated | Clears session cookie | 200 */
export async function POST() {
  await clearSessionCookie();
  return ok({ loggedOut: true });
}
