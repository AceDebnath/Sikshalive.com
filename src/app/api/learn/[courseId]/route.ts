/**
 * @module src/app/api/learn/[courseId]/route
 * @description Full Coursera-style course player state for an enrolled student (or Admin preview).
 */

import { requireUser } from '@/lib/auth';
import { getStudentCoursePlayerData } from '@/services/learning.service';
import { ok, handleApiError } from '@/lib/api-response';

/** GET /api/learn/[courseId] | Enrolled Student / Admin Preview | 200, 401, 403, 404 */
export async function GET(_request: Request, { params }: { params: Promise<{ courseId: string }> }) {
  try {
    const [session, { courseId }] = await Promise.all([requireUser(), params]);
    const data = await getStudentCoursePlayerData(session, courseId);
    return ok(data);
  } catch (err) {
    return handleApiError(err);
  }
}
