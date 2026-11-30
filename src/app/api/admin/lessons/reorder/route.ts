/**
 * @module src/app/api/admin/lessons/reorder/route
 * @description Moves lessons within or across modules and re-indexes sequentially in one transaction.
 */

import { requireAdmin } from '@/lib/auth';
import { reorderLessonsSchema } from '@/validations/curriculum.schema';
import { reorderLessonsAcrossModules } from '@/services/curriculum.service';
import { ok, handleApiError } from '@/lib/api-response';

/** PATCH /api/admin/lessons/reorder | Admin Only | Body: { targetModuleId, orderedLessonIds } */
export async function PATCH(request: Request) {
  try {
    await requireAdmin();
    const body = reorderLessonsSchema.parse(await request.json());
    const result = await reorderLessonsAcrossModules(body.targetModuleId, body.orderedLessonIds);
    return ok(result);
  } catch (err) {
    return handleApiError(err);
  }
}
