/**
 * @module src/app/api/lessons/[lessonId]/complete/route
 * @description Toggles lesson completion and recalculates course progressPct inside a transaction.
 */

import { requireUser } from '@/lib/auth';
import { toggleCompleteSchema } from '@/validations/curriculum.schema';
import { toggleLessonCompletion } from '@/services/learning.service';
import { ok, handleApiError } from '@/lib/api-response';

/** POST /api/lessons/[lessonId]/complete | Enrolled Student | Body: { completed: boolean } | 200 */
export async function POST(request: Request, { params }: { params: { lessonId: string } }) {
  try {
    const session = await requireUser();
    const body = toggleCompleteSchema.parse(await request.json());
    const result = await toggleLessonCompletion(session, params.lessonId, body.completed);
    return ok(result);
  } catch (err) {
    return handleApiError(err);
  }
}
