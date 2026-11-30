/**
 * @module src/app/api/admin/lessons/[lessonId]/route
 * @description Updates or deletes a LessonItem and recalculates student course progress.
 */

import { requireAdmin } from '@/lib/auth';
import { updateLessonSchema } from '@/validations/curriculum.schema';
import { updateLessonItem, deleteLessonItem } from '@/services/curriculum.service';
import { ok, handleApiError } from '@/lib/api-response';

/** PATCH /api/admin/lessons/[lessonId] | Admin Only */
export async function PATCH(request: Request, { params }: { params: { lessonId: string } }) {
  try {
    await requireAdmin();
    const body = updateLessonSchema.parse(await request.json());
    const lesson = await updateLessonItem(params.lessonId, body);
    return ok({ lesson });
  } catch (err) {
    return handleApiError(err);
  }
}

/** DELETE /api/admin/lessons/[lessonId] | Admin Only */
export async function DELETE(_request: Request, { params }: { params: { lessonId: string } }) {
  try {
    await requireAdmin();
    const result = await deleteLessonItem(params.lessonId);
    return ok(result);
  } catch (err) {
    return handleApiError(err);
  }
}
