/**
 * @module src/app/api/admin/courses/route
 * @description Admin course listing and atomic course + N-module creation endpoint.
 */

import { requireAdmin } from '@/lib/auth';
import { createCourseSchema } from '@/validations/course.schema';
import { createCourseWithModules, getAdminOverviewStats } from '@/services/course.service';
import { ok, created, handleApiError } from '@/lib/api-response';

/** GET /api/admin/courses | Admin Only | Lists all courses with counts */
export async function GET() {
  try {
    await requireAdmin();
    const data = await getAdminOverviewStats();
    return ok({ courses: data.courses });
  } catch (err) {
    return handleApiError(err);
  }
}

/** POST /api/admin/courses | Admin Only | Atomically creates Course + N sequential Modules | 201 */
export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = createCourseSchema.parse(await request.json());
    const course = await createCourseWithModules(body);
    return created({ course });
  } catch (err) {
    return handleApiError(err);
  }
}
