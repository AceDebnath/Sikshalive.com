/**
 * @module src/app/api/admin/courses/[courseId]/teams/route
 * @description Upserts the Microsoft Teams Live classroom schedule for a course.
 */

import { requireAdmin } from '@/lib/auth';
import { teamsScheduleSchema } from '@/validations/course.schema';
import { upsertTeamsSchedule } from '@/services/curriculum.service';
import { ok, handleApiError } from '@/lib/api-response';

/** PUT /api/admin/courses/[courseId]/teams | Admin Only | Upserts TeamsSchedule */
export async function PUT(request: Request, { params }: { params: { courseId: string } }) {
  try {
    await requireAdmin();
    const body = teamsScheduleSchema.parse(await request.json());
    const teamsSchedule = await upsertTeamsSchedule(params.courseId, body);
    return ok({ teamsSchedule });
  } catch (err) {
    return handleApiError(err);
  }
}
