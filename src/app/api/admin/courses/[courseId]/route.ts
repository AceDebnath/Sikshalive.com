/**
 * @module src/app/api/admin/courses/[courseId]/route
 * @description Admin course graph fetch, metadata update, and safe cascading deletion.
 */

import { requireAdmin } from '@/lib/auth';
import { updateCourseSchema } from '@/validations/course.schema';
import {
  getAdminCourseStudioGraph,
  updateCourseMetadata,
  deleteCourseSafely
} from '@/services/course.service';
import { ok, handleApiError } from '@/lib/api-response';

/** GET /api/admin/courses/[courseId] | Admin Only | Full course studio graph */
export async function GET(_request: Request, { params }: { params: Promise<{ courseId: string }> }) {
  try {
    await requireAdmin();
    const { courseId } = await params;
    const course = await getAdminCourseStudioGraph(courseId);
    return ok({ course });
  } catch (err) {
    return handleApiError(err);
  }
}

/** PATCH /api/admin/courses/[courseId] | Admin Only | Updates course metadata */
export async function PATCH(request: Request, { params }: { params: Promise<{ courseId: string }> }) {
  try {
    await requireAdmin();
    const { courseId } = await params;
    const body = updateCourseSchema.parse(await request.json());
    const course = await updateCourseMetadata(courseId, body);
    return ok({ course });
  } catch (err) {
    return handleApiError(err);
  }
}

/** DELETE /api/admin/courses/[courseId]?force=true | Admin Only | Safe cascading delete */
export async function DELETE(request: Request, { params }: { params: Promise<{ courseId: string }> }) {
  try {
    await requireAdmin();
    const { courseId } = await params;
    const force = new URL(request.url).searchParams.get('force') === 'true';
    const result = await deleteCourseSafely(courseId, force);
    return ok(result);
  } catch (err) {
    return handleApiError(err);
  }
}
