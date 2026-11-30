/**
 * @module src/app/api/admin/students/route
 * @description Admin Enrollments & Certificates ledger with certificate revocation and re-issue controls.
 */

import { z } from 'zod';
import { requireAdmin } from '@/lib/auth';
import {
  getAdminStudentsLedger,
  revokeCertificate,
  reissueCertificate
} from '@/services/certificate.service';
import { ok, handleApiError } from '@/lib/api-response';

const reissueSchema = z.object({
  userId: z.string().min(1),
  courseId: z.string().min(1),
  scorePct: z.coerce.number().int().min(0).max(100)
});

const revokeSchema = z.object({
  certificateId: z.string().min(1)
});

/** GET /api/admin/students | Admin Only | Returns enrollment & certificate ledger */
export async function GET() {
  try {
    await requireAdmin();
    const records = await getAdminStudentsLedger();
    return ok({ records });
  } catch (err) {
    return handleApiError(err);
  }
}

/** POST /api/admin/students | Admin Only | Re-issues a verified certificate */
export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = reissueSchema.parse(await request.json());
    const certificate = await reissueCertificate(body.userId, body.courseId, body.scorePct);
    return ok({ certificate });
  } catch (err) {
    return handleApiError(err);
  }
}

/** DELETE /api/admin/students | Admin Only | Revokes an issued certificate */
export async function DELETE(request: Request) {
  try {
    await requireAdmin();
    const body = revokeSchema.parse(await request.json());
    const result = await revokeCertificate(body.certificateId);
    return ok(result);
  } catch (err) {
    return handleApiError(err);
  }
}
