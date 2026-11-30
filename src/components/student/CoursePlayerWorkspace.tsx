'use client';

/**
 * @module src/components/student/CoursePlayerWorkspace
 * @description Coursera-style two-zone Course Player with adaptive stage rendering (VIDEO / TEAMS_SESSION / STUDY_MATERIAL).
 */

import { useEffect, useMemo, useState } from 'react';
import { CheckCircle2, ChevronLeft, ChevronRight, Loader2, Eye } from 'lucide-react';
import { SyllabusSidebar } from '@/components/student/SyllabusSidebar';
import { LiveTeamsBanner } from '@/components/student/LiveTeamsBanner';
import { VideoLessonStage } from '@/components/student/VideoLessonStage';
import { TeamsSessionStage } from '@/components/student/TeamsSessionStage';
import { StudyMaterialStage } from '@/components/student/StudyMaterialStage';
import { MarkdownRenderer } from '@/components/shared/MarkdownRenderer';
import { DeliveryModeBadge } from '@/components/shared/DeliveryModeBadge';
import { useToast } from '@/components/shared/ToastProvider';
import type { CourseDeliveryMode, LessonDetailDto, ModuleDto, TeamsScheduleDto } from '@/types/domain';

interface PlayerInitialData {
  course: {
    id: string;
    title: string;
    batchTag: string;
    deliveryMode: CourseDeliveryMode;
    requiredCompletionPct: number;
  };
  isAdminPreview: boolean;
  progressPct: number;
  lastLessonId: string | null;
  completedLessonIds: string[];
  teamsSchedule: TeamsScheduleDto | null;
  quiz: { isEnabled: boolean } | null;
  quizUnlocked: boolean;
  certificateCode: string | null;
  modules: ModuleDto[];
}

export function CoursePlayerWorkspace({
  initialData,
  requestedLessonId
}: {
  initialData: PlayerInitialData;
  requestedLessonId?: string;
}) {
  const { showToast } = useToast();
  const orderedLessons = useMemo(
    () => initialData.modules.flatMap((m) => m.lessons),
    [initialData.modules]
  );
  const startId = requestedLessonId || initialData.lastLessonId || orderedLessons[0]?.id || null;

  const [activeLessonId, setActiveLessonId] = useState<string | null>(startId);
  const [activeLesson, setActiveLesson] = useState<LessonDetailDto | null>(
    orderedLessons.find((l) => l.id === startId) ?? orderedLessons[0] ?? null
  );
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set(initialData.completedLessonIds));
  const [progressPct, setProgressPct] = useState(initialData.progressPct);
  const [quizUnlocked, setQuizUnlocked] = useState(initialData.quizUnlocked);
  const [loadingLesson, setLoadingLesson] = useState(false);
  const [toggling, setToggling] = useState(false);

  useEffect(() => {
    if (!activeLessonId) return;
    let cancelled = false;
    setLoadingLesson(true);
    fetch(`/api/learn/${initialData.course.id}/lessons/${activeLessonId}`)
      .then((r) => r.json())
      .then((json) => {
        if (!cancelled && json.success) setActiveLesson(json.data.lesson);
      })
      .finally(() => {
        if (!cancelled) setLoadingLesson(false);
      });
    return () => {
      cancelled = true;
    };
  }, [activeLessonId, initialData.course.id]);

  const currentIdx = orderedLessons.findIndex((l) => l.id === activeLessonId);
  const prevLesson = currentIdx > 0 ? orderedLessons[currentIdx - 1] : null;
  const nextLesson = currentIdx >= 0 && currentIdx < orderedLessons.length - 1 ? orderedLessons[currentIdx + 1] : null;
  const isCompleted = activeLessonId ? completedIds.has(activeLessonId) : false;

  async function handleToggleComplete() {
    if (!activeLessonId) return;
    const nextState = !isCompleted;
    setToggling(true);
    try {
      const res = await fetch(`/api/lessons/${activeLessonId}/complete`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: nextState })
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        showToast(json.error?.message ?? 'Could not update progress', 'error');
        return;
      }
      const nextSet = new Set(completedIds);
      if (nextState) nextSet.add(activeLessonId);
      else nextSet.delete(activeLessonId);
      setCompletedIds(nextSet);
      setProgressPct(json.data.progressPct);
      setQuizUnlocked(initialData.isAdminPreview || Boolean(json.data.quizUnlocked));
      showToast(nextState ? 'Marked as completed!' : 'Marked incomplete', 'success');
    } finally {
      setToggling(false);
    }
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col lg:flex-row">
      <SyllabusSidebar
        courseId={initialData.course.id}
        courseTitle={initialData.course.title}
        progressPct={progressPct}
        requiredCompletionPct={initialData.course.requiredCompletionPct}
        modules={initialData.modules}
        activeLessonId={activeLessonId}
        completedIds={completedIds}
        quizEnabled={Boolean(initialData.quiz?.isEnabled)}
        quizUnlocked={quizUnlocked}
        certificateCode={initialData.certificateCode}
        onSelectLesson={setActiveLessonId}
      />

      <main className="flex-1 p-4 sm:p-8">
        <div className="mx-auto max-w-4xl">
          {initialData.isAdminPreview && (
            <div className="mb-4 flex items-center gap-2 rounded-lg border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-900">
              <Eye className="h-4 w-4" /> Admin Preview as Student Mode — Changes here do not affect student records.
            </div>
          )}

          <LiveTeamsBanner courseId={initialData.course.id} schedule={initialData.teamsSchedule} />

          {loadingLesson ? (
            <div className="flex items-center justify-center py-20 text-slate-500">
              <Loader2 className="mr-2 h-5 w-5 animate-spin" /> Loading lesson...
            </div>
          ) : activeLesson ? (
            <div>
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <h1 className="text-2xl font-bold text-indigo-950">{activeLesson.title}</h1>
                <DeliveryModeBadge mode={initialData.course.deliveryMode} />
              </div>

              {activeLesson.type === 'VIDEO' && <VideoLessonStage lesson={activeLesson} />}
              {activeLesson.type === 'TEAMS_SESSION' && (
                <TeamsSessionStage courseId={initialData.course.id} lesson={activeLesson} />
              )}

              {activeLesson.contentMarkdown && (
                <div className="mt-6 rounded-xl border border-slate-200 bg-white p-6">
                  <MarkdownRenderer content={activeLesson.contentMarkdown} />
                </div>
              )}

              <StudyMaterialStage lessonId={activeLesson.id} materials={activeLesson.materials} />

              <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-5">
                <button
                  type="button"
                  disabled={!prevLesson}
                  onClick={() => prevLesson && setActiveLessonId(prevLesson.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" /> Previous Lesson
                </button>

                <button
                  type="button"
                  disabled={toggling}
                  onClick={handleToggleComplete}
                  className={`inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold text-white transition ${
                    isCompleted ? 'bg-green-700 hover:bg-green-800' : 'bg-[#1E1B4B] hover:bg-indigo-900'
                  }`}
                >
                  <CheckCircle2 className="h-4 w-4" />
                  {isCompleted ? 'Completed' : 'Mark as Completed'}
                </button>

                <button
                  type="button"
                  disabled={!nextLesson}
                  onClick={() => nextLesson && setActiveLessonId(nextLesson.id)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-40"
                >
                  Next Lesson <ChevronRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          ) : (
            <p className="py-12 text-center text-sm text-slate-500">This course has no lessons yet.</p>
          )}
        </div>
      </main>
    </div>
  );
}
