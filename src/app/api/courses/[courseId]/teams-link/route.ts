/**
 * @module src/app/api/courses/[courseId]/teams-link/route
 * @description Protected Microsoft Teams meeting URL retrieval for enrolled students only.
 */

import { requireUser } from '@/lib/auth';
import { getProtectedTeamsLink } from '@/services/learning.service';
import { ok, handleApiError } from '@/lib/api-response';

/** GET /api/courses/[courseId]/teams-link | Enrolled Student | 200, 401, 403, 404 */
export async function GET(_request: Request, { params }: { params: Promise<{ courseId: string }> }) {
  try {
    const [session, { courseId }] = await Promise.all([requireUser(), params]);
    const data = await getProtectedTeamsLink(session, courseId);
    return ok(data);
  } catch (err) {
    return handleApiError(err);
  }
}
