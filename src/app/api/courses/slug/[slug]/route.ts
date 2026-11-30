/**
 * @module src/app/api/courses/slug/[slug]/route
 * @description Course overview & read-only syllabus endpoint.
 * @security Strips teamsMeetingUrl and youtubeVideoId unless caller is enrolled.
 */

import { getSessionUser } from '@/lib/auth';
import { getCourseBySlug } from '@/services/course.service';
import { ok, handleApiError } from '@/lib/api-response';

/** GET /api/courses/slug/[slug] | Public / Optional Auth | 200, 404 */
export async function GET(_request: Request, { params }: { params: { slug: string } }) {
  try {
    const session = await getSessionUser();
    const course = await getCourseBySlug(params.slug, session);
    return ok({ course });
  } catch (err) {
    return handleApiError(err);
  }
}
