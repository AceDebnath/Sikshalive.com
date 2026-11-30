/**
 * @module src/app/api/courses/[courseId]/quiz/start/route
 * @description Creates or resumes a timed QuizAttempt and returns sanitized, shuffled questions.
 * @security Never exposes correctIndex in response payloads.
 */

import { requireUser } from '@/lib/auth';
import { startStudentQuizAttempt } from '@/services/quiz.service';
import { ok, handleApiError } from '@/lib/api-response';

/** POST /api/courses/[courseId]/quiz/start | Enrolled Student (progress >= requiredCompletionPct) | 200, 403 */
export async function POST(_request: Request, { params }: { params: { courseId: string } }) {
  try {
    const session = await requireUser();
    const data = await startStudentQuizAttempt(session, params.courseId);
    return ok(data);
  } catch (err) {
    return handleApiError(err);
  }
}
