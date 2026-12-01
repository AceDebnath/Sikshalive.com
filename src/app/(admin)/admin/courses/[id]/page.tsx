/**
 * @module src/app/(admin)/admin/courses/[id]/page
 * @description Route 13 (/admin/courses/[id]) — Lightweight Server Component shell fetching initial course graph
 * and mounting the modular 4-tab StudioWorkspace (strictly <= 110 lines).
 */

import { notFound } from 'next/navigation';
import { getAdminCourseStudioGraph } from '@/services/course.service';
import { StudioWorkspace } from '@/components/admin/studio/StudioWorkspace';
import type { CourseStudioDto } from '@/types/domain';

export default async function AdminCourseStudioPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  let raw;
  try {
    raw = await getAdminCourseStudioGraph(id);
  } catch {
    notFound();
  }

  const initialCourse: CourseStudioDto = {
    id: raw.id,
    slug: raw.slug,
    title: raw.title,
    batchTag: raw.batchTag,
    description: raw.description,
    thumbnailUrl: raw.thumbnailUrl,
    priceInr: raw.priceInr,
    deliveryMode: raw.deliveryMode,
    isPublished: raw.isPublished,
    passingScorePct: raw.passingScorePct,
    requiredCompletionPct: raw.requiredCompletionPct,
    teamsSchedule: raw.teamsSchedule
      ? {
          id: raw.teamsSchedule.id,
          sessionTitle: raw.teamsSchedule.sessionTitle,
          teamsMeetingUrl: raw.teamsSchedule.teamsMeetingUrl,
          scheduledAt: raw.teamsSchedule.scheduledAt?.toISOString() ?? null,
          isActive: raw.teamsSchedule.isActive,
          notes: raw.teamsSchedule.notes
        }
      : null,
    modules: raw.modules.map((m) => ({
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
        youtubeEmbedUrl: null,
        teamsJoinUrl: l.teamsJoinUrl,
        teamsSessionAt: l.teamsSessionAt?.toISOString() ?? null,
        materials: l.materials
      }))
    })),
    quiz: raw.quiz
      ? {
          id: raw.quiz.id,
          title: raw.quiz.title,
          timeLimitMinutes: raw.quiz.timeLimitMinutes,
          isEnabled: raw.quiz.isEnabled,
          questions: raw.quiz.questions.map((q) => ({
            id: q.id,
            prompt: q.prompt,
            options: Array.isArray(q.options) ? (q.options as string[]) : [],
            correctIndex: q.correctIndex,
            points: q.points,
            orderIndex: q.orderIndex
          }))
        }
      : null
  };

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      <StudioWorkspace initialCourse={initialCourse} />
    </main>
  );
}
