'use client';

/**
 * @module src/components/admin/studio/TeamsScheduleTab
 * @description Panel B — Microsoft Teams Live classroom scheduler with strict domain validation.
 */

import { useState } from 'react';
import { Loader2, Users } from 'lucide-react';
import { useToast } from '@/components/shared/ToastProvider';
import { toLocalDateTimeInputValue } from '@/lib/format';
import type { TeamsScheduleDto } from '@/types/domain';

export function TeamsScheduleTab({
  courseId,
  initialSchedule,
  onSaved
}: {
  courseId: string;
  initialSchedule: TeamsScheduleDto | null;
  onSaved: (schedule: TeamsScheduleDto) => void;
}) {
  const { showToast } = useToast();
  const [sessionTitle, setSessionTitle] = useState(initialSchedule?.sessionTitle ?? '');
  const [teamsMeetingUrl, setTeamsMeetingUrl] = useState(initialSchedule?.teamsMeetingUrl ?? '');
  const [scheduledAt, setScheduledAt] = useState(
    toLocalDateTimeInputValue(initialSchedule?.scheduledAt)
  );
  const [isActive, setIsActive] = useState(initialSchedule?.isActive ?? true);
  const [notes, setNotes] = useState(initialSchedule?.notes ?? '');
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/courses/${courseId}/teams`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionTitle,
          teamsMeetingUrl,
          scheduledAt: scheduledAt ? new Date(scheduledAt).toISOString() : null,
          isActive,
          notes: notes || null
        })
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        showToast(json.error?.message ?? 'Could not save Teams schedule', 'error');
        return;
      }
      onSaved(json.data.teamsSchedule);
      showToast('Microsoft Teams Live schedule updated across all enrolled students!', 'success');
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
      <div className="flex items-center gap-2 text-indigo-950">
        <Users className="h-5 w-5 text-indigo-600" />
        <h2 className="text-base font-bold">Microsoft Teams Live Classroom Configuration</h2>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700">Live Session Topic</label>
        <input required value={sessionTitle} onChange={(e) => setSessionTitle(e.target.value)} placeholder="e.g., Live Lecture 05: Gauss Law & PYQs" className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700">Microsoft Teams Meeting URL (HTTPS)</label>
        <input required type="url" value={teamsMeetingUrl} onChange={(e) => setTeamsMeetingUrl(e.target.value)} placeholder="https://teams.microsoft.com/l/meetup-join/..." className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="block text-xs font-semibold text-slate-700">Scheduled Date & Time</label>
          <input type="datetime-local" value={scheduledAt} onChange={(e) => setScheduledAt(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <div className="flex items-end pb-2">
          <label className="flex cursor-pointer items-center gap-2 text-sm font-medium text-slate-700">
            <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)} />
            Show Live Class Banner on Student Dashboards
          </label>
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700">Joining Instructions / Notes</label>
        <textarea rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
      </div>

      <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-[#4F46E5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700">
        {saving && <Loader2 className="h-4 w-4 animate-spin" />} Save Teams Live Schedule
      </button>
    </form>
  );
}
