'use client';

/**
 * @module src/components/student/JoinTeamsButton
 * @description Fetches protected Microsoft Teams meeting link on click and opens in a secure new tab.
 */

import { useState } from 'react';
import { ExternalLink, Loader2 } from 'lucide-react';
import { useToast } from '@/components/shared/ToastProvider';

export function JoinTeamsButton({
  courseId,
  directUrl,
  label = 'Join on Microsoft Teams'
}: {
  courseId: string;
  directUrl?: string | null;
  label?: string;
}) {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(false);

  async function handleJoin() {
    if (directUrl) {
      window.open(directUrl, '_blank', 'noopener,noreferrer');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/courses/${courseId}/teams-link`);
      const json = await res.json();
      if (!res.ok || !json.success || !json.data?.teamsMeetingUrl) {
        showToast(json.error?.message ?? 'Unable to load Microsoft Teams link', 'error');
        return;
      }
      window.open(json.data.teamsMeetingUrl, '_blank', 'noopener,noreferrer');
    } finally {
      setLoading(false);
    }
  }

  return (
    <button
      type="button"
      onClick={handleJoin}
      disabled={loading}
      className="inline-flex items-center gap-2 rounded-lg bg-[#4F46E5] px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ExternalLink className="h-4 w-4" />}
      {label}
    </button>
  );
}
