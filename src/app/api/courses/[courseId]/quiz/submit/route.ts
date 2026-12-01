/**
 * @module src/app/api/courses/[courseId]/quiz/submit/route
 * @description Grades a timed QuizAttempt server-side and auto-issues an immutable Certificate on pass.
 */

import { requireUser } from '@/lib/auth';
import { submitQuizSchema } from '@/validations/quiz.schema';
import { submitStudentQuizAttempt } from '@/services/quiz.service';
import { assertRateLimit } from '@/lib/rate-limit';
import { ok, handleApiError } from '@/lib/api-response';

/** POST /api/courses/[courseId]/quiz/submit | Enrolled Student | Body: { attemptId, answers } | 200, 400, 409, 429 */
export async function POST(request: Request, { params }: { params: Promise<{ courseId: string }> }) {
  try {
    const [session, { courseId }] = await Promise.all([requireUser(), params]);
    assertRateLimit(`quiz-submit:${session.userId}`, 15, 60_000);
    const body = submitQuizSchema.parse(await request.json());
    const result = await submitStudentQuizAttempt(session, courseId, body.attemptId, body.answers);
    return ok(result);
  } catch (err) {
    return handleApiError(err);
  }
}
