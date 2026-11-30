'use client';

/**
 * @module src/components/admin/studio/StudioHeaderBar
 * @description Persistent top status bar for Admin Course Studio with publish toggle and Preview Student View link.
 */

import { useState } from 'react';
import Link from 'next/link';
import { Eye, Globe, Lock, Loader2 } from 'lucide-react';
import { DeliveryModeBadge } from '@/components/shared/DeliveryModeBadge';
import { useToast } from '@/components/shared/ToastProvider';
import type { CourseStudioDto } from '@/types/domain';

export function StudioHeaderBar({
  course,
  onPublishChanged
}: {
  course: CourseStudioDto;
  onPublishChanged: (isPublished: boolean) => void;
}) {
  const { showToast } = useToast();
  const [busy, setBusy] = useState(false);

  async function togglePublish() {
    setBusy(true);
    try {
      const next = !course.isPublished;
      const res = await fetch(`/api/admin/courses/${course.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isPublished: next })
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        showToast(json.error?.message ?? 'Publish check failed', 'error');
        return;
      }
      onPublishChanged(next);
      showToast(next ? 'Course published to student catalog!' : 'Course reverted to draft.', 'success');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">{course.batchTag}</span>
          <DeliveryModeBadge mode={course.deliveryMode} />
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${course.isPublished ? 'bg-green-100 text-green-800' : 'bg-slate-200 text-slate-700'}`}>
            {course.isPublished ? 'Published' : 'Draft'}
          </span>
        </div>
        <h1 className="mt-2 text-xl font-bold text-indigo-950">{course.title}</h1>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <Link
          href={`/learn/${course.id}`}
          target="_blank"
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          <Eye className="h-4 w-4" /> Preview Student View
        </Link>
        <button
          type="button"
          disabled={busy}
          onClick={togglePublish}
          className={`inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-xs font-semibold text-white ${
            course.isPublished ? 'bg-slate-700 hover:bg-slate-800' : 'bg-green-700 hover:bg-green-800'
          }`}
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : course.isPublished ? <Lock className="h-4 w-4" /> : <Globe className="h-4 w-4" />}
          {course.isPublished ? 'Unpublish' : 'Publish Course'}
        </button>
      </div>
    </div>
  );
}
