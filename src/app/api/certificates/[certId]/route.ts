/**
 * @module src/app/api/certificates/[certId]/route
 * @description Fetches canonical certificate details for the print viewer.
 */

import { getSessionUser } from '@/lib/auth';
import { getCertificateForViewer } from '@/services/certificate.service';
import { ok, handleApiError } from '@/lib/api-response';

export const dynamic = 'force-dynamic';

/** GET /api/certificates/[certId] | Student Owner / Admin / Public Code | 200, 403, 404 */
export async function GET(_request: Request, { params }: { params: Promise<{ certId: string }> }) {
  try {
    const [{ certId }, session] = await Promise.all([params, getSessionUser()]);
    const certificate = await getCertificateForViewer(certId, session);
    return ok({ certificate });
  } catch (err) {
    return handleApiError(err);
  }
}
