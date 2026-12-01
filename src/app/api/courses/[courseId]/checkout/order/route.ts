/**
 * @module src/app/api/courses/[courseId]/checkout/order/route
 * @description Creates a Razorpay payment order for a paid course enrollment.
 */

import { requireUser } from '@/lib/auth';
import { createRazorpayCheckoutOrder } from '@/services/razorpay.service';
import { assertRateLimit } from '@/lib/rate-limit';
import { created, handleApiError } from '@/lib/api-response';

/** POST /api/courses/[courseId]/checkout/order | Authenticated Student | 201, 400, 401, 404, 409, 429, 503 */
export async function POST(_request: Request, { params }: { params: Promise<{ courseId: string }> }) {
  try {
    const [session, { courseId }] = await Promise.all([requireUser(), params]);
    assertRateLimit(`checkout-order:${session.userId}`, 10, 60_000);
    const order = await createRazorpayCheckoutOrder(session, courseId);
    return created({ order });
  } catch (err) {
    return handleApiError(err);
  }
}
