/**
 * @module src/app/api/learn/[courseId]/lessons/[lessonId]/route
 * @description Fetches lesson content, updates lastAccessedLessonId, and resolves YouTube Unlisted embed URL if VIDEO.
 */

import { requireUser } from '@/lib/auth';
import { getLessonDetailForStudent } from '@/services/learning.service';
import { ok, handleApiError } from '@/lib/api-response';

/** GET /api/learn/[courseId]/lessons/[lessonId] | Enrolled Student | 200, 401, 403, 404 */
export async function GET(
  _request: Request,
  { params }: { params: { courseId: string; lessonId: string } }
) {
  try {
    const session = await requireUser();
    const lesson = await getLessonDetailForStudent(session, params.courseId, params.lessonId);
    return ok({ lesson });
  } catch (err) {
    return handleApiError(err);
  }
}
