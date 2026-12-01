/**
 * @module src/app/api/admin/courses/[courseId]/modules/reorder/route
 * @description Atomically reorders course modules using a normalized 0-based orderIndex array.
 */

import { requireAdmin } from '@/lib/auth';
import { reorderModulesSchema } from '@/validations/curriculum.schema';
import { reorderModules } from '@/services/curriculum.service';
import { ok, handleApiError } from '@/lib/api-response';

/** PATCH /api/admin/courses/[courseId]/modules/reorder | Admin Only | Body: { orderedModuleIds } */
export async function PATCH(request: Request, { params }: { params: Promise<{ courseId: string }> }) {
  try {
    await requireAdmin();
    const { courseId } = await params;
    const body = reorderModulesSchema.parse(await request.json());
    const result = await reorderModules(courseId, body.orderedModuleIds);
    return ok(result);
  } catch (err) {
    return handleApiError(err);
  }
}
