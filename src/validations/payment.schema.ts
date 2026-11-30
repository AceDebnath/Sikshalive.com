/**
 * @module src/validations/payment.schema
 * @description Zod schemas for Razorpay checkout verification.
 */

import { z } from 'zod';

export const razorpayVerifySchema = z.object({
  razorpay_order_id: z.string().trim().min(1, 'Order ID is required'),
  razorpay_payment_id: z.string().trim().min(1, 'Payment ID is required'),
  razorpay_signature: z.string().trim().min(1, 'Payment signature is required')
});
