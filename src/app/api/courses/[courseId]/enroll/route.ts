/**
 * @module src/app/api/courses/[courseId]/enroll/route
 * @description Idempotent student enrollment endpoint.
 */

import { requireUser } from '@/lib/auth';
import { enrollStudentInCourse } from '@/services/learning.service';
import { created, handleApiError } from '@/lib/api-response';

/** POST /api/courses/[courseId]/enroll | Authenticated Student | 201, 401, 404 */
export async function POST(_request: Request, { params }: { params: Promise<{ courseId: string }> }) {
  try {
    const [session, { courseId }] = await Promise.all([requireUser(), params]);
    const enrollment = await enrollStudentInCourse(session.userId, courseId);
    return created({ enrollment });
  } catch (err) {
    return handleApiError(err);
  }
}
