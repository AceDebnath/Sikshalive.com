'use client';

/**
 * @module src/components/student/TeamsSessionStage
 * @description Zero-video Live Session Check-in card for TEAMS_SESSION lesson items.
 */

import { Users, Calendar } from 'lucide-react';
import { LiveStatusBadge } from '@/components/shared/LiveStatusBadge';
import { JoinTeamsButton } from '@/components/student/JoinTeamsButton';
import { formatIstDateTime } from '@/lib/format';
import type { LessonDetailDto } from '@/types/domain';

export function TeamsSessionStage({
  courseId,
  lesson
}: {
  courseId: string;
  lesson: LessonDetailDto;
}) {
  return (
    <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-indigo-900">
          <Users className="h-5 w-5 text-indigo-600" />
          <span className="text-xs font-bold uppercase tracking-wider">Live Microsoft Teams Session Check-In</span>
        </div>
        <LiveStatusBadge scheduledAt={lesson.teamsSessionAt} />
      </div>
      <h3 className="mt-3 text-xl font-bold text-indigo-950">{lesson.title}</h3>
      <p className="mt-1 flex items-center gap-1.5 text-sm text-indigo-800">
        <Calendar className="h-4 w-4" />
        Scheduled: {formatIstDateTime(lesson.teamsSessionAt)}
      </p>
      <div className="mt-5 flex flex-wrap items-center gap-3">
        <JoinTeamsButton courseId={courseId} directUrl={lesson.teamsJoinUrl} label="Launch Microsoft Teams Class" />
        <span className="text-xs text-slate-600">
          After attending the live session, click <strong>Mark as Completed</strong> below.
        </span>
      </div>
    </div>
  );
}
