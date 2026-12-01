/**
 * @module src/app/api/admin/courses/[courseId]/modules/[moduleId]/route
 * @description Updates or deletes a course module and re-normalizes orderIndex values.
 */

import { requireAdmin } from '@/lib/auth';
import { updateModuleSchema } from '@/validations/curriculum.schema';
import { updateModule, deleteModuleAndNormalize } from '@/services/curriculum.service';
import { ok, handleApiError } from '@/lib/api-response';

/** PATCH /api/admin/courses/[courseId]/modules/[moduleId] | Admin Only */
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ courseId: string; moduleId: string }> }
) {
  try {
    await requireAdmin();
    const { courseId, moduleId } = await params;
    const body = updateModuleSchema.parse(await request.json());
    const mod = await updateModule(courseId, moduleId, body);
    return ok({ module: mod });
  } catch (err) {
    return handleApiError(err);
  }
}

/** DELETE /api/admin/courses/[courseId]/modules/[moduleId] | Admin Only */
export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ courseId: string; moduleId: string }> }
) {
  try {
    await requireAdmin();
    const { courseId, moduleId } = await params;
    const result = await deleteModuleAndNormalize(courseId, moduleId);
    return ok(result);
  } catch (err) {
    return handleApiError(err);
  }
}
