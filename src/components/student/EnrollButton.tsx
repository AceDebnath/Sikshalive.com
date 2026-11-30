'use client';

/**
 * @module src/components/student/EnrollButton
 * @description Interactive Enroll / Razorpay Checkout / Continue Learning CTA.
 */

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, ArrowRight, CreditCard } from 'lucide-react';
import { useToast } from '@/components/shared/ToastProvider';
import { formatInr } from '@/lib/format';

interface RazorpaySuccessResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayCheckoutOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: { name: string; email: string };
  theme: { color: string };
  handler: (response: RazorpaySuccessResponse) => void;
  modal?: { ondismiss?: () => void };
}

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayCheckoutOptions) => { open: () => void };
  }
}

function loadRazorpayScript(): Promise<boolean> {
  if (typeof window !== 'undefined' && window.Razorpay) {
    return Promise.resolve(true);
  }
  return new Promise((resolve) => {
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

export function EnrollButton({
  courseId,
  courseTitle,
  priceInr,
  isLoggedIn,
  isEnrolled,
  lastLessonId
}: {
  courseId: string;
  courseTitle: string;
  priceInr: number;
  isLoggedIn: boolean;
  isEnrolled: boolean;
  lastLessonId?: string | null;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);

  async function handleFreeEnroll() {
    const res = await fetch(`/api/courses/${courseId}/enroll`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({})
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      showToast(json.error?.message ?? 'Enrollment failed', 'error');
      return;
    }
    showToast('Enrolled successfully! Opening your classroom...', 'success');
    router.push(`/learn/${courseId}`);
    router.refresh();
  }

  async function handlePaidCheckout(): Promise<boolean> {
    const loaded = await loadRazorpayScript();
    if (!loaded || !window.Razorpay) {
      showToast('Could not load Razorpay Checkout. Check your internet connection.', 'error');
      return false;
    }

    const orderRes = await fetch(`/api/courses/${courseId}/checkout/order`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' }
    });
    const orderJson = await orderRes.json();
    if (!orderRes.ok || !orderJson.success) {
      showToast(orderJson.error?.message ?? 'Could not initiate Razorpay order', 'error');
      return false;
    }

    const order = orderJson.data.order as {
      orderId: string;
      amountPaise: number;
      currency: string;
      keyId: string;
      courseTitle: string;
      userEmail: string;
      userName: string;
    };

    const rzp = new window.Razorpay({
      key: order.keyId,
      amount: order.amountPaise,
      currency: order.currency,
      name: 'SikshaLive',
      description: courseTitle,
      order_id: order.orderId,
      prefill: { name: order.userName, email: order.userEmail },
      theme: { color: '#1E1B4B' },
      modal: {
        ondismiss: () => setLoading(false)
      },
      handler: async (paymentResponse: RazorpaySuccessResponse) => {
        try {
          const verifyRes = await fetch(`/api/courses/${courseId}/checkout/verify`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(paymentResponse)
          });
          const verifyJson = await verifyRes.json();
          if (!verifyRes.ok || !verifyJson.success) {
            showToast(verifyJson.error?.message ?? 'Payment verification failed', 'error');
            return;
          }
          showToast('Payment verified! Opening your classroom...', 'success');
          router.push(`/learn/${courseId}`);
          router.refresh();
        } finally {
          setLoading(false);
        }
      }
    });

    rzp.open();
    return true;
  }

  async function handleClick() {
    if (!isLoggedIn) {
      router.push('/login');
      return;
    }
    if (isEnrolled) {
      const target = lastLessonId ? `/learn/${courseId}?lesson=${lastLessonId}` : `/learn/${courseId}`;
      router.push(target);
      return;
    }

    setLoading(true);
    let keepLoading = false;
    try {
      if (priceInr <= 0) {
        await handleFreeEnroll();
      } else {
        keepLoading = await handlePaidCheckout();
      }
    } finally {
      if (!keepLoading) setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={loading}
      className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#1E1B4B] px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-900 disabled:opacity-60"
    >
      {loading ? (
        <Loader2 className="h-4 w-4 animate-spin" />
      ) : !isEnrolled && priceInr > 0 ? (
        <CreditCard className="h-4 w-4" />
      ) : null}
      {isEnrolled
        ? 'Continue Learning'
        : priceInr > 0
          ? `Buy & Enroll — ${formatInr(priceInr)}`
          : 'Enroll Now (Free)'}
      <ArrowRight className="h-4 w-4" />
    </button>
  );
}
