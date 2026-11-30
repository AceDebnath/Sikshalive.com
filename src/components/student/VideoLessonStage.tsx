'use client';

/**
 * @module src/components/student/VideoLessonStage
 * @description Renders an embedded YouTube Unlisted lecture player or a clean empty-state notice.
 */

import { Youtube } from 'lucide-react';
import type { LessonDetailDto } from '@/types/domain';

export function VideoLessonStage({ lesson }: { lesson: LessonDetailDto }) {
  if (lesson.youtubeEmbedUrl) {
    return (
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-black aspect-video shadow-sm">
        <iframe
          src={lesson.youtubeEmbedUrl}
          title={lesson.title}
          className="h-full w-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-slate-900 p-10 text-center text-white aspect-video">
      <Youtube className="h-10 w-10 text-red-400" />
      <p className="mt-3 text-base font-semibold">No YouTube Unlisted lecture linked for this lesson yet.</p>
      <p className="mt-1 text-xs text-slate-400">
        Ask your instructor to add the Unlisted YouTube link in Admin Studio, or review the study notes below.
      </p>
    </div>
  );
}
