'use client';

/**
 * @module src/components/shared/LiveStatusBadge
 * @description Displays pulsing LIVE NOW, Upcoming, or Completed indicator based on scheduledAt.
 */

import { useEffect, useState } from 'react';
import { getLiveSessionStatus } from '@/lib/format';
import type { LiveSessionStatus } from '@/types/domain';

export function LiveStatusBadge({ scheduledAt }: { scheduledAt: string | null | undefined }) {
  const [status, setStatus] = useState<LiveSessionStatus>(() => getLiveSessionStatus(scheduledAt));

  useEffect(() => {
    setStatus(getLiveSessionStatus(scheduledAt));
    const timer = setInterval(() => setStatus(getLiveSessionStatus(scheduledAt)), 60_000);
    return () => clearInterval(timer);
  }, [scheduledAt]);

  if (status === 'LIVE_NOW') {
    return (
      <span
        suppressHydrationWarning
        className="inline-flex items-center gap-1.5 rounded-full bg-red-600 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide text-white"
      >
        <span className="h-2 w-2 animate-ping rounded-full bg-white" />
        LIVE NOW
      </span>
    );
  }

  if (status === 'UPCOMING') {
    return (
      <span
        suppressHydrationWarning
        className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-xs font-semibold text-amber-800"
      >
        Upcoming Live Class
      </span>
    );
  }

  return (
    <span
      suppressHydrationWarning
      className="inline-flex items-center rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-medium text-slate-700"
    >
      Session Completed
    </span>
  );
}
