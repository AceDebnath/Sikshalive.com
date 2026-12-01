/**
 * @module src/app/api/lessons/[lessonId]/materials/[fileId]/route
 * @description Validates enrollment before returning the CloudFront PDF download URL.
 */

import { requireUser } from '@/lib/auth';
import { getProtectedMaterialDownload } from '@/services/learning.service';
import { ok, handleApiError } from '@/lib/api-response';

/** GET /api/lessons/[lessonId]/materials/[fileId] | Enrolled Student | 200, 401, 403, 404 */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ lessonId: string; fileId: string }> }
) {
  try {
    const [session, { lessonId, fileId }] = await Promise.all([requireUser(), params]);
    const material = await getProtectedMaterialDownload(session, lessonId, fileId);
    return ok({ material });
  } catch (err) {
    return handleApiError(err);
  }
}
