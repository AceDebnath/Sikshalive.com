/**
 * @module src/app/api/admin/account/route
 * @description Authenticated Admin endpoint to rotate admin email, display name, and password.
 * @security Requires currentPassword verification, rate limiting, and rotates JWT tokenVersion.
 */

import { requireAdmin, setSessionCookie } from '@/lib/auth';
import { updateAccountSchema } from '@/validations/auth.schema';
import { updateAccountCredentials } from '@/services/auth.service';
import { assertRateLimit } from '@/lib/rate-limit';
import { ok, handleApiError } from '@/lib/api-response';

/** PATCH /api/admin/account | Admin Only | Body: { currentPassword, newEmail?, newFullName?, newPassword? } */
export async function PATCH(request: Request) {
  try {
    const admin = await requireAdmin();
    assertRateLimit(`admin-account:${admin.userId}`, 5, 60_000);
    const body = updateAccountSchema.parse(await request.json());
    const updatedUser = await updateAccountCredentials(admin.userId, body);
    await setSessionCookie(updatedUser);
    return ok({
      user: {
        userId: updatedUser.userId,
        email: updatedUser.email,
        fullName: updatedUser.fullName,
        role: updatedUser.role
      }
    });
  } catch (err) {
    return handleApiError(err);
  }
}
