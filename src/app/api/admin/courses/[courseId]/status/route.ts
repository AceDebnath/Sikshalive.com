/**
 * @module src/app/api/admin/courses/[courseId]/status/route
 * @description Publishes or unpublishes a course after minimum readiness validation.
 */

import { requireAdmin } from '@/lib/auth';
import { publishStatusSchema } from '@/validations/course.schema';
import { toggleCoursePublishStatus } from '@/services/course.service';
import { ok, handleApiError } from '@/lib/api-response';

/** PATCH /api/admin/courses/[courseId]/status | Admin Only | Body: { isPublished: boolean } */
export async function PATCH(request: Request, { params }: { params: { courseId: string } }) {
  try {
    await requireAdmin();
    const body = publishStatusSchema.parse(await request.json());
    const course = await toggleCoursePublishStatus(params.courseId, body.isPublished);
    return ok({ course });
  } catch (err) {
    return handleApiError(err);
  }
}
