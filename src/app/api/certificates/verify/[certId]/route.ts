/**
 * @module src/app/api/certificates/verify/[certId]/route
 * @description Rate-limited public employer/university credential verification endpoint.
 */

import { verifyPublicCertificate } from '@/services/certificate.service';
import { assertRateLimit, getClientIp } from '@/lib/rate-limit';
import { ok, handleApiError } from '@/lib/api-response';

/** GET /api/certificates/verify/[certId] | Public (30 req/min/IP) | 200, 429 */
export async function GET(request: Request, { params }: { params: Promise<{ certId: string }> }) {
  try {
    assertRateLimit(`verify:${getClientIp(request)}`, 30, 60_000);
    const { certId } = await params;
    const result = await verifyPublicCertificate(certId);
    return ok({ valid: Boolean(result), certificate: result });
  } catch (err) {
    return handleApiError(err);
  }
}
