/**
 * @module src/services/razorpay.service
 * @description Razorpay order creation and HMAC-SHA256 signature verification for paid course enrollments.
 * @security Never trust client-side payment status; verifies HMAC signature with RAZORPAY_KEY_SECRET before enrolling.
 * @related src/app/api/courses/[courseId]/checkout/order/route.ts, src/app/api/courses/[courseId]/checkout/verify/route.ts
 */

import crypto from 'crypto';
import Razorpay from 'razorpay';
import { prisma } from '@/lib/prisma';
import { AppError } from '@/lib/api-response';
import type { SessionUser } from '@/types/domain';

function getRazorpayCredentials(): { keyId: string; keySecret: string } {
  const keyId = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || '';
  const keySecret = process.env.RAZORPAY_KEY_SECRET || '';

  if (!keyId || !keySecret) {
    throw new AppError(
      'Razorpay is not configured yet. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to .env.',
      503,
      'RAZORPAY_NOT_CONFIGURED'
    );
  }
  return { keyId, keySecret };
}

export async function createRazorpayCheckoutOrder(session: SessionUser, courseId: string) {
  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course || !course.isPublished) {
    throw new AppError('Course is not available for enrollment.', 404, 'COURSE_NOT_AVAILABLE');
  }

  const existingEnrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId: session.userId, courseId } }
  });
  if (existingEnrollment) {
    throw new AppError('You are already enrolled in this course.', 409, 'ALREADY_ENROLLED');
  }

  if (course.priceInr <= 0) {
    throw new AppError('This course is free; use direct enrollment.', 400, 'COURSE_IS_FREE');
  }

  const { keyId, keySecret } = getRazorpayCredentials();
  const amountPaise = course.priceInr * 100;

  // Reuse an open unpaid order created in the last 30 minutes for the same price to prevent order-creation spam.
  const recentOrderCutoff = new Date(Date.now() - 30 * 60 * 1000);
  const reusablePayment = await prisma.payment.findFirst({
    where: {
      userId: session.userId,
      courseId: course.id,
      status: 'CREATED',
      amountPaise,
      createdAt: { gte: recentOrderCutoff }
    },
    orderBy: { createdAt: 'desc' }
  });

  if (reusablePayment) {
    return {
      orderId: reusablePayment.razorpayOrderId,
      amountPaise,
      currency: reusablePayment.currency,
      keyId,
      courseTitle: course.title,
      userEmail: session.email,
      userName: session.fullName
    };
  }

  const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });

  const order = await razorpay.orders.create({
    amount: amountPaise,
    currency: 'INR',
    receipt: `sl_${course.id.slice(-8)}_${Date.now()}`,
    notes: {
      courseId: course.id,
      userId: session.userId
    }
  });

  await prisma.payment.create({
    data: {
      userId: session.userId,
      courseId: course.id,
      razorpayOrderId: order.id,
      amountPaise,
      currency: 'INR',
      status: 'CREATED'
    }
  });

  return {
    orderId: order.id,
    amountPaise,
    currency: 'INR',
    keyId,
    courseTitle: course.title,
    userEmail: session.email,
    userName: session.fullName
  };
}

export async function verifyRazorpayCheckoutPayment(
  session: SessionUser,
  courseId: string,
  input: {
    razorpay_order_id: string;
    razorpay_payment_id: string;
    razorpay_signature: string;
  }
) {
  const { keyId, keySecret } = getRazorpayCredentials();

  const payment = await prisma.payment.findUnique({
    where: { razorpayOrderId: input.razorpay_order_id }
  });
  if (!payment || payment.userId !== session.userId || payment.courseId !== courseId) {
    throw new AppError('Payment order not found for this user and course.', 404, 'ORDER_NOT_FOUND');
  }

  const expectedSignature = crypto
    .createHmac('sha256', keySecret)
    .update(`${input.razorpay_order_id}|${input.razorpay_payment_id}`)
    .digest('hex');

  const expectedBuf = Buffer.from(expectedSignature, 'utf8');
  const receivedBuf = Buffer.from(input.razorpay_signature, 'utf8');
  const signatureValid =
    expectedBuf.length === receivedBuf.length && crypto.timingSafeEqual(expectedBuf, receivedBuf);

  if (!signatureValid) {
    if (payment.status === 'CREATED') {
      await prisma.payment.update({
        where: { id: payment.id },
        data: { status: 'FAILED' }
      });
    }
    throw new AppError('Payment signature verification failed.', 400, 'INVALID_PAYMENT_SIGNATURE');
  }

  if (payment.status === 'PAID') {
    const existingEnrollment = await prisma.enrollment.upsert({
      where: { userId_courseId: { userId: session.userId, courseId } },
      update: {},
      create: { userId: session.userId, courseId, progressPct: 0 }
    });
    return {
      enrollment: existingEnrollment,
      paymentId: payment.razorpayPaymentId ?? input.razorpay_payment_id
    };
  }

  // Server-side authoritative verification against Razorpay API (guards amount, currency, and payment status).
  const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
  const fetchedPayment = await razorpay.payments.fetch(input.razorpay_payment_id);
  if (
    fetchedPayment.order_id !== input.razorpay_order_id ||
    Number(fetchedPayment.amount) !== payment.amountPaise ||
    fetchedPayment.currency !== payment.currency ||
    (fetchedPayment.status !== 'captured' && fetchedPayment.status !== 'authorized')
  ) {
    throw new AppError(
      'Payment amount or capture status could not be verified with Razorpay.',
      400,
      'PAYMENT_VERIFICATION_MISMATCH'
    );
  }

  const enrollment = await prisma.$transaction(async (tx) => {
    const updated = await tx.payment.updateMany({
      where: { id: payment.id, status: { not: 'PAID' } },
      data: {
        status: 'PAID',
        razorpayPaymentId: input.razorpay_payment_id,
        razorpaySignature: input.razorpay_signature,
        paidAt: new Date()
      }
    });
    if (updated.count === 0) {
      return tx.enrollment.upsert({
        where: { userId_courseId: { userId: session.userId, courseId } },
        update: {},
        create: { userId: session.userId, courseId, progressPct: 0 }
      });
    }

    return tx.enrollment.upsert({
      where: { userId_courseId: { userId: session.userId, courseId } },
      update: {},
      create: { userId: session.userId, courseId, progressPct: 0 }
    });
  });

  return { enrollment, paymentId: input.razorpay_payment_id };
}
