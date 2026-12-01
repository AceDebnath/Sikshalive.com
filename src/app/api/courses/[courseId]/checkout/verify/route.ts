/**
 * @module src/app/api/courses/[courseId]/checkout/verify/route
 * @description Verifies Razorpay HMAC-SHA256 payment signature and activates course enrollment.
 */

import { requireUser } from '@/lib/auth';
import { razorpayVerifySchema } from '@/validations/payment.schema';
import { verifyRazorpayCheckoutPayment } from '@/services/razorpay.service';
import { assertRateLimit } from '@/lib/rate-limit';
import { ok, handleApiError } from '@/lib/api-response';

/** POST /api/courses/[courseId]/checkout/verify | Authenticated Student | 200, 400, 401, 404, 429 */
export async function POST(request: Request, { params }: { params: Promise<{ courseId: string }> }) {
  try {
    const [session, { courseId }] = await Promise.all([requireUser(), params]);
    assertRateLimit(`checkout-verify:${session.userId}`, 15, 60_000);
    const body = razorpayVerifySchema.parse(await request.json());
    const result = await verifyRazorpayCheckoutPayment(session, courseId, body);
    return ok(result);
  } catch (err) {
    return handleApiError(err);
  }
}
