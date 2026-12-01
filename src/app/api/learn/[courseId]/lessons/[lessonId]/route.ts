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
  { params }: { params: Promise<{ courseId: string; lessonId: string }> }
) {
  try {
    const [session, { courseId, lessonId }] = await Promise.all([requireUser(), params]);
    const lesson = await getLessonDetailForStudent(session, courseId, lessonId);
    return ok({ lesson });
  } catch (err) {
    return handleApiError(err);
  }
}
