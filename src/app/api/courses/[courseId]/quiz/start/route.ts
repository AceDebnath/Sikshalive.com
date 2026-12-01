/**
 * @module src/app/api/courses/[courseId]/quiz/start/route
 * @description Creates or resumes a timed QuizAttempt and returns sanitized, shuffled questions.
 * @security Never exposes correctIndex in response payloads.
 */

import { requireUser } from '@/lib/auth';
import { startStudentQuizAttempt } from '@/services/quiz.service';
import { assertRateLimit } from '@/lib/rate-limit';
import { ok, handleApiError } from '@/lib/api-response';

/** POST /api/courses/[courseId]/quiz/start | Enrolled Student (progress >= requiredCompletionPct) | 200, 403, 429 */
export async function POST(_request: Request, { params }: { params: Promise<{ courseId: string }> }) {
  try {
    const [session, { courseId }] = await Promise.all([requireUser(), params]);
    assertRateLimit(`quiz-start:${session.userId}`, 15, 60_000);
    const data = await startStudentQuizAttempt(session, courseId);
    return ok(data);
  } catch (err) {
    return handleApiError(err);
  }
}
