'use client';

/**
 * @module src/components/student/SyllabusSidebar
 * @description 320px Coursera-style collapsible syllabus sidebar with completion checkmarks and Final Test lock state.
 */

import Link from 'next/link';
import { CheckCircle2, Circle, FileText, Lock, Award, Users, Video } from 'lucide-react';
import type { ModuleDto } from '@/types/domain';

export function SyllabusSidebar({
  courseId,
  courseTitle,
  progressPct,
  requiredCompletionPct,
  modules,
  activeLessonId,
  completedIds,
  quizEnabled,
  quizUnlocked,
  certificateCode,
  onSelectLesson
}: {
  courseId: string;
  courseTitle: string;
  progressPct: number;
  requiredCompletionPct: number;
  modules: ModuleDto[];
  activeLessonId: string | null;
  completedIds: Set<string>;
  quizEnabled: boolean;
  quizUnlocked: boolean;
  certificateCode: string | null;
  onSelectLesson: (lessonId: string) => void;
}) {
  return (
    <aside className="w-full shrink-0 border-r border-slate-200 bg-white lg:w-80">
      <div className="border-b border-slate-200 p-4">
        <p className="text-xs font-bold uppercase tracking-wider text-indigo-700">Course Syllabus</p>
        <h2 className="mt-1 line-clamp-2 text-sm font-bold text-indigo-950">{courseTitle}</h2>
        <div className="mt-3">
          <div className="flex justify-between text-xs text-slate-600">
            <span>Course Progress</span>
            <span className="font-semibold text-green-700">{progressPct}%</span>
          </div>
          <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-slate-200">
            <div className="h-full rounded-full bg-green-700 transition-all" style={{ width: `${progressPct}%` }} />
          </div>
        </div>
      </div>

      <div className="max-h-[calc(100vh-14rem)] overflow-y-auto p-3 space-y-4">
        {modules.map((mod, mIdx) => (
          <div key={mod.id}>
            <p className="px-2 text-xs font-bold uppercase tracking-wide text-slate-500">
              Module {mIdx + 1}: {mod.title}
            </p>
            <ul className="mt-1.5 space-y-1">
              {mod.lessons.map((lesson) => {
                const isActive = lesson.id === activeLessonId;
                const isDone = completedIds.has(lesson.id);
                return (
                  <li key={lesson.id}>
                    <button
                      type="button"
                      onClick={() => onSelectLesson(lesson.id)}
                      className={`flex w-full items-start gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs transition ${
                        isActive
                          ? 'border-l-4 border-[#1E1B4B] bg-indigo-50 font-semibold text-indigo-950'
                          : 'text-slate-700 hover:bg-slate-50'
                      }`}
                    >
                      {isDone ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-green-700" />
                      ) : (
                        <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-300" />
                      )}
                      <span className="flex-1">{lesson.title}</span>
                      {lesson.type === 'VIDEO' && <Video className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-700" />}
                      {lesson.type === 'TEAMS_SESSION' && <Users className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600" />}
                      {lesson.type === 'STUDY_MATERIAL' && <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}

        {quizEnabled && (
          <div className="border-t border-slate-200 pt-3">
            {quizUnlocked ? (
              <Link
                href={`/learn/${courseId}/test`}
                className="flex items-center justify-between rounded-lg bg-amber-600 px-3 py-2.5 text-xs font-bold text-white hover:bg-amber-500"
              >
                <span>Take Final Assessment</span>
                <Award className="h-4 w-4" />
              </Link>
            ) : (
              <div className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs text-slate-500">
                <Lock className="h-4 w-4 shrink-0" />
                <span>Final Test unlocks at {requiredCompletionPct}% progress</span>
              </div>
            )}
          </div>
        )}

        {certificateCode && (
          <Link
            href={`/certificates/${certificateCode}`}
            className="flex items-center justify-center gap-2 rounded-lg bg-green-700 px-3 py-2 text-xs font-bold text-white hover:bg-green-800"
          >
            <Award className="h-4 w-4" /> View Verified Certificate
          </Link>
        )}
      </div>
    </aside>
  );
}
