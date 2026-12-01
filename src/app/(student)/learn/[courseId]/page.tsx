/**
 * @module src/app/(student)/learn/[courseId]/page
 * @description Route 07 (/learn/[courseId]) — Structured Coursera-style Course Player Server Shell.
 */

import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { getStudentCoursePlayerData } from '@/services/learning.service';
import { buildYouTubeEmbedUrl } from '@/services/youtube.service';
import { CoursePlayerWorkspace } from '@/components/student/CoursePlayerWorkspace';

export default async function CoursePlayerPage({
  params,
  searchParams
}: {
  params: Promise<{ courseId: string }>;
  searchParams: Promise<{ lesson?: string }>;
}) {
  const [{ courseId }, { lesson: requestedLessonId }, session] = await Promise.all([
    params,
    searchParams,
    getSessionUser()
  ]);
  if (!session) redirect('/login');

  let data;
  try {
    data = await getStudentCoursePlayerData(session, courseId);
  } catch {
    redirect('/dashboard');
  }

  const serializedModules = data.modules.map((m) => ({
    id: m.id,
    courseId: m.courseId,
    title: m.title,
    description: m.description,
    orderIndex: m.orderIndex,
    lessons: m.lessons.map((l) => ({
      id: l.id,
      moduleId: l.moduleId,
      title: l.title,
      type: l.type,
      orderIndex: l.orderIndex,
      contentMarkdown: l.contentMarkdown,
      youtubeVideoId: l.youtubeVideoId,
      videoDurationSec: l.videoDurationSec,
      youtubeEmbedUrl: l.type === 'VIDEO' ? buildYouTubeEmbedUrl(l.youtubeVideoId) : null,
      teamsJoinUrl: l.teamsJoinUrl,
      teamsSessionAt: l.teamsSessionAt?.toISOString() ?? null,
      materials: l.materials
    }))
  }));

  return (
    <CoursePlayerWorkspace
      requestedLessonId={requestedLessonId}
      initialData={{
        course: data.course,
        isAdminPreview: data.isAdminPreview,
        progressPct: data.progressPct,
        lastLessonId: data.lastLessonId,
        completedLessonIds: data.completedLessonIds,
        teamsSchedule: data.teamsSchedule
          ? {
              id: data.teamsSchedule.id,
              sessionTitle: data.teamsSchedule.sessionTitle,
              teamsMeetingUrl: data.teamsSchedule.teamsMeetingUrl,
              scheduledAt: data.teamsSchedule.scheduledAt?.toISOString() ?? null,
              isActive: data.teamsSchedule.isActive,
              notes: data.teamsSchedule.notes
            }
          : null,
        quiz: data.quiz ? { isEnabled: data.quiz.isEnabled } : null,
        quizUnlocked: data.quizUnlocked,
        certificateCode: data.certificate?.certificateCode ?? null,
        modules: serializedModules
      }}
    />
  );
}
