'use client';

/**
 * @module src/components/student/LiveTeamsBanner
 * @description High-contrast Live Class on Microsoft Teams strip pinned above the learning stage.
 */

import { Calendar } from 'lucide-react';
import { LiveStatusBadge } from '@/components/shared/LiveStatusBadge';
import { JoinTeamsButton } from '@/components/student/JoinTeamsButton';
import { formatIstDateTime } from '@/lib/format';
import type { TeamsScheduleDto } from '@/types/domain';

export function LiveTeamsBanner({
  courseId,
  schedule
}: {
  courseId: string;
  schedule: TeamsScheduleDto | null;
}) {
  if (!schedule || !schedule.isActive) return null;

  return (
    <div className="mb-6 rounded-xl border border-indigo-200 bg-[#1E1B4B] p-4 text-white shadow-sm">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <LiveStatusBadge scheduledAt={schedule.scheduledAt} />
            <span className="text-xs font-medium text-indigo-200">Microsoft Teams Live Classroom</span>
          </div>
          <h2 className="mt-1.5 text-base font-bold text-white">{schedule.sessionTitle}</h2>
          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-indigo-200">
            <Calendar className="h-3.5 w-3.5" />
            {formatIstDateTime(schedule.scheduledAt)}
          </p>
          {schedule.notes && <p className="mt-1.5 text-xs text-amber-200">{schedule.notes}</p>}
        </div>
        <JoinTeamsButton courseId={courseId} directUrl={schedule.teamsMeetingUrl} />
      </div>
    </div>
  );
}
