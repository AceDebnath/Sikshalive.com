/**
 * @module src/app/api/courses/slug/[slug]/route
 * @description Course overview & read-only syllabus endpoint.
 * @security Strips teamsMeetingUrl and youtubeVideoId unless caller is enrolled.
 */

import { getSessionUser } from '@/lib/auth';
import { getCourseBySlug } from '@/services/course.service';
import { ok, handleApiError } from '@/lib/api-response';

/** GET /api/courses/slug/[slug] | Public / Optional Auth | 200, 404 */
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const [{ slug }, session] = await Promise.all([params, getSessionUser()]);
    const course = await getCourseBySlug(slug, session);
    return ok({ course });
  } catch (err) {
    return handleApiError(err);
  }
}
