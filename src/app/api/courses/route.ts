/**
 * @module src/app/api/courses/route
 * @description Filterable published course catalog endpoint.
 */

import { getSessionUser } from '@/lib/auth';
import { listPublishedCourses } from '@/services/course.service';
import { ok, handleApiError } from '@/lib/api-response';
import type { CourseDeliveryMode } from '@/types/domain';

export const dynamic = 'force-dynamic';

/** GET /api/courses?mode=TEAMS_ONLY|RECORDED_AND_LIVE&batch=... | Public / Optional Auth | 200 */
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const modeParam = searchParams.get('mode');
    const mode: CourseDeliveryMode | undefined =
      modeParam === 'TEAMS_ONLY' || modeParam === 'RECORDED_AND_LIVE' ? modeParam : undefined;
    const batch = searchParams.get('batch') ?? undefined;
    const session = await getSessionUser();
    const courses = await listPublishedCourses({ mode, batch }, session);
    return ok({ courses });
  } catch (err) {
    return handleApiError(err);
  }
}
