/**
 * @module src/services/curriculum.service
 * @description Admin CRUD for Teams schedules, modules, polymorphic lessons, and atomic reordering.
 * @related src/services/learning.service.ts
 */

import { prisma } from '@/lib/prisma';
import { AppError } from '@/lib/api-response';
import { extractYouTubeVideoId } from '@/services/youtube.service';
import type { LessonItemType } from '@/types/domain';

export async function upsertTeamsSchedule(
  courseId: string,
  input: {
    sessionTitle: string;
    teamsMeetingUrl: string;
    scheduledAt?: string | null;
    isActive: boolean;
    notes?: string | null;
  }
) {
  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) throw new AppError('Course not found.', 404, 'NOT_FOUND');

  return prisma.teamsSchedule.upsert({
    where: { courseId },
    update: {
      sessionTitle: input.sessionTitle,
      teamsMeetingUrl: input.teamsMeetingUrl,
      scheduledAt: input.scheduledAt ? new Date(input.scheduledAt) : null,
      isActive: input.isActive,
      notes: input.notes ?? null
    },
    create: {
      courseId,
      sessionTitle: input.sessionTitle,
      teamsMeetingUrl: input.teamsMeetingUrl,
      scheduledAt: input.scheduledAt ? new Date(input.scheduledAt) : null,
      isActive: input.isActive,
      notes: input.notes ?? null
    }
  });
}

export async function addModule(courseId: string, input: { title: string; description?: string | null }) {
  const maxMod = await prisma.module.aggregate({
    where: { courseId },
    _max: { orderIndex: true }
  });
  const nextIndex = (maxMod._max.orderIndex ?? -1) + 1;

  return prisma.module.create({
    data: {
      courseId,
      title: input.title,
      description: input.description ?? null,
      orderIndex: nextIndex
    },
    include: { lessons: true }
  });
}

export async function updateModule(
  courseId: string,
  moduleId: string,
  input: { title?: string; description?: string | null }
) {
  const mod = await prisma.module.findFirst({ where: { id: moduleId, courseId } });
  if (!mod) throw new AppError('Module not found.', 404, 'NOT_FOUND');

  return prisma.module.update({
    where: { id: moduleId },
    data: input
  });
}

export async function deleteModuleAndNormalize(courseId: string, moduleId: string) {
  const mod = await prisma.module.findFirst({ where: { id: moduleId, courseId } });
  if (!mod) throw new AppError('Module not found.', 404, 'NOT_FOUND');

  // Business rationale: Re-normalize remaining orderIndex values in a transaction so
  // gaps never accumulate and Up/Down reorder math stays deterministic.
  await prisma.$transaction(async (tx) => {
    await tx.module.delete({ where: { id: moduleId } });
    const remaining = await tx.module.findMany({
      where: { courseId },
      orderBy: { orderIndex: 'asc' },
      select: { id: true }
    });
    for (let i = 0; i < remaining.length; i++) {
      await tx.module.update({ where: { id: remaining[i].id }, data: { orderIndex: i } });
    }
  });

  await recalculateAllEnrollmentsForCourse(courseId);
  return { deletedModuleId: moduleId };
}

export async function reorderModules(courseId: string, orderedModuleIds: string[]) {
  await prisma.$transaction(
    orderedModuleIds.map((id, index) =>
      prisma.module.updateMany({
        where: { id, courseId },
        data: { orderIndex: index }
      })
    )
  );
  return { orderedModuleIds };
}

export async function addLessonToModule(
  moduleId: string,
  input: {
    title: string;
    type: LessonItemType;
    contentMarkdown?: string | null;
    youtubeVideoId?: string | null;
    videoDurationSec?: number | null;
    teamsJoinUrl?: string | null;
    teamsSessionAt?: string | null;
    materials?: Array<{
      fileName: string;
      fileUrl: string;
      fileSizeBytes: number;
      mimeType: string;
    }>;
  }
) {
  const mod = await prisma.module.findUnique({ where: { id: moduleId } });
  if (!mod) throw new AppError('Module not found.', 404, 'NOT_FOUND');

  let normalizedYoutubeId: string | null = null;
  if (input.type === 'VIDEO' && input.youtubeVideoId) {
    normalizedYoutubeId = extractYouTubeVideoId(input.youtubeVideoId);
    if (!normalizedYoutubeId) {
      throw new AppError('Enter a valid YouTube Unlisted URL or 11-character video ID.', 400, 'INVALID_YOUTUBE_URL');
    }
  }

  const maxLesson = await prisma.lessonItem.aggregate({
    where: { moduleId },
    _max: { orderIndex: true }
  });
  const nextIndex = (maxLesson._max.orderIndex ?? -1) + 1;

  // TEAMS_SESSION and STUDY_MATERIAL items bypass YouTube video checks
  // so TEAMS_ONLY courses never fail validation when zero video assets are linked.
  const lesson = await prisma.lessonItem.create({
    data: {
      moduleId,
      title: input.title,
      type: input.type,
      orderIndex: nextIndex,
      contentMarkdown: input.contentMarkdown ?? null,
      youtubeVideoId: normalizedYoutubeId,
      videoDurationSec: input.type === 'VIDEO' ? input.videoDurationSec ?? null : null,
      teamsJoinUrl: input.teamsJoinUrl || null,
      teamsSessionAt: input.teamsSessionAt ? new Date(input.teamsSessionAt) : null,
      materials: input.materials?.length ? { create: input.materials } : undefined
    },
    include: { materials: true }
  });

  // Recalculate enrollment progress dynamically while leaving issued certificates immutable.
  await recalculateAllEnrollmentsForCourse(mod.courseId);
  return lesson;
}

export async function updateLessonItem(
  lessonId: string,
  input: {
    title?: string;
    type?: LessonItemType;
    contentMarkdown?: string | null;
    youtubeVideoId?: string | null;
    videoDurationSec?: number | null;
    teamsJoinUrl?: string | null;
    teamsSessionAt?: string | null;
    materials?: Array<{
      fileName: string;
      fileUrl: string;
      fileSizeBytes: number;
      mimeType: string;
    }>;
  }
) {
  const existing = await prisma.lessonItem.findUnique({ where: { id: lessonId } });
  if (!existing) throw new AppError('Lesson item not found.', 404, 'NOT_FOUND');

  let normalizedYoutubeId: string | null | undefined = undefined;
  if (input.youtubeVideoId !== undefined) {
    if (!input.youtubeVideoId) {
      normalizedYoutubeId = null;
    } else {
      normalizedYoutubeId = extractYouTubeVideoId(input.youtubeVideoId);
      if (!normalizedYoutubeId) {
        throw new AppError('Enter a valid YouTube Unlisted URL or 11-character video ID.', 400, 'INVALID_YOUTUBE_URL');
      }
    }
  }

  return prisma.$transaction(async (tx) => {
    if (input.materials) {
      await tx.lessonMaterial.deleteMany({ where: { lessonItemId: lessonId } });
    }
    return tx.lessonItem.update({
      where: { id: lessonId },
      data: {
        title: input.title ?? undefined,
        type: input.type ?? undefined,
        contentMarkdown: input.contentMarkdown !== undefined ? input.contentMarkdown : undefined,
        youtubeVideoId: normalizedYoutubeId,
        videoDurationSec: input.videoDurationSec !== undefined ? input.videoDurationSec : undefined,
        teamsJoinUrl: input.teamsJoinUrl !== undefined ? input.teamsJoinUrl || null : undefined,
        teamsSessionAt:
          input.teamsSessionAt !== undefined
            ? input.teamsSessionAt
              ? new Date(input.teamsSessionAt)
              : null
            : undefined,
        materials: input.materials?.length ? { create: input.materials } : undefined
      },
      include: { materials: true }
    });
  });
}

export async function deleteLessonItem(lessonId: string) {
  const lesson = await prisma.lessonItem.findUnique({
    where: { id: lessonId },
    include: { module: { select: { courseId: true } } }
  });
  if (!lesson) throw new AppError('Lesson item not found.', 404, 'NOT_FOUND');

  await prisma.lessonItem.delete({ where: { id: lessonId } });
  await recalculateAllEnrollmentsForCourse(lesson.module.courseId);
  return { deletedLessonId: lessonId };
}

export async function reorderLessonsAcrossModules(targetModuleId: string, orderedLessonIds: string[]) {
  const mod = await prisma.module.findUnique({ where: { id: targetModuleId } });
  if (!mod) throw new AppError('Target module not found.', 404, 'NOT_FOUND');

  await prisma.$transaction(
    orderedLessonIds.map((id, index) =>
      prisma.lessonItem.updateMany({
        where: { id, module: { courseId: mod.courseId } },
        data: { moduleId: targetModuleId, orderIndex: index }
      })
    )
  );
  return { targetModuleId, orderedLessonIds };
}

export async function recalculateAllEnrollmentsForCourse(courseId: string): Promise<void> {
  const lessons = await prisma.lessonItem.findMany({
    where: { module: { courseId } },
    select: { id: true }
  });
  const totalLessons = lessons.length;
  const lessonIds = lessons.map((l) => l.id);

  const enrollments = await prisma.enrollment.findMany({
    where: { courseId },
    select: { id: true, userId: true }
  });

  for (const enr of enrollments) {
    const completedCount =
      totalLessons === 0
        ? 0
        : await prisma.lessonProgress.count({
            where: { userId: enr.userId, lessonItemId: { in: lessonIds }, isCompleted: true }
          });
    const pct = totalLessons === 0 ? 0 : Math.round((completedCount / totalLessons) * 100);
    await prisma.enrollment.update({
      where: { id: enr.id },
      data: {
        progressPct: pct,
        completedAt: pct === 100 ? new Date() : null
      }
    });
  }
}
