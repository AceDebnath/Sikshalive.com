/**
 * @module src/app/api/admin/stats/route
 * @description Admin Studio telemetry endpoint aggregating courses, delivery modes, enrollments, and certificates.
 */

import { requireAdmin } from '@/lib/auth';
import { getAdminOverviewStats } from '@/services/course.service';
import { ok, handleApiError } from '@/lib/api-response';

export const dynamic = 'force-dynamic';

/** GET /api/admin/stats | Admin Only | 200, 401, 403 */
export async function GET() {
  try {
    await requireAdmin();
    const stats = await getAdminOverviewStats();
    return ok(stats);
  } catch (err) {
    return handleApiError(err);
  }
}
