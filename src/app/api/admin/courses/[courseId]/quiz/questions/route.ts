/**
 * @module src/app/api/admin/courses/[courseId]/quiz/questions/route
 * @description Admin CRUD for Final Test settings (timeLimitMinutes, isEnabled) and 4-option MCQ questions.
 */

import { requireAdmin } from '@/lib/auth';
import {
  createQuestionSchema,
  updateQuestionSchema,
  deleteQuestionSchema,
  quizSettingsSchema
} from '@/validations/quiz.schema';
import {
  addQuizQuestion,
  updateQuizQuestion,
  deleteQuizQuestion,
  upsertQuizSettings
} from '@/services/quiz.service';
import { ok, created, handleApiError } from '@/lib/api-response';

/** POST /api/admin/courses/[courseId]/quiz/questions | Admin Only | Adds a new MCQ question */
export async function POST(request: Request, { params }: { params: Promise<{ courseId: string }> }) {
  try {
    await requireAdmin();
    const { courseId } = await params;
    const body = createQuestionSchema.parse(await request.json());
    const question = await addQuizQuestion(courseId, body);
    return created({ question });
  } catch (err) {
    return handleApiError(err);
  }
}

/** PATCH /api/admin/courses/[courseId]/quiz/questions | Admin Only | Updates quiz settings OR a question */
export async function PATCH(request: Request, { params }: { params: Promise<{ courseId: string }> }) {
  try {
    await requireAdmin();
    const { courseId } = await params;
    const raw = (await request.json()) as Record<string, unknown>;
    if ('questionId' in raw) {
      const parsed = updateQuestionSchema.parse(raw);
      const { questionId, ...rest } = parsed;
      const question = await updateQuizQuestion(courseId, questionId, rest);
      return ok({ question });
    }
    const settings = quizSettingsSchema.parse(raw);
    const quiz = await upsertQuizSettings(courseId, settings);
    return ok({ quiz });
  } catch (err) {
    return handleApiError(err);
  }
}

/** DELETE /api/admin/courses/[courseId]/quiz/questions | Admin Only | Deletes an MCQ question */
export async function DELETE(request: Request, { params }: { params: Promise<{ courseId: string }> }) {
  try {
    await requireAdmin();
    const { courseId } = await params;
    const body = deleteQuestionSchema.parse(await request.json());
    const result = await deleteQuizQuestion(courseId, body.questionId);
    return ok(result);
  } catch (err) {
    return handleApiError(err);
  }
}
