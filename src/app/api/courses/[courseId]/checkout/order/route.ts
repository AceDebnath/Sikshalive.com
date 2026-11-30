/**
 * @module src/app/api/courses/[courseId]/checkout/order/route
 * @description Creates a Razorpay payment order for a paid course enrollment.
 */

import { requireUser } from '@/lib/auth';
import { createRazorpayCheckoutOrder } from '@/services/razorpay.service';
import { created, handleApiError } from '@/lib/api-response';

/** POST /api/courses/[courseId]/checkout/order | Authenticated Student | 201, 400, 401, 404, 409, 503 */
export async function POST(_request: Request, { params }: { params: { courseId: string } }) {
  try {
    const session = await requireUser();
    const order = await createRazorpayCheckoutOrder(session, params.courseId);
    return created({ order });
  } catch (err) {
    return handleApiError(err);
  }
}
