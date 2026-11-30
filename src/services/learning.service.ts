/**
 * @module src/services/learning.service
 * @description Student enrollment, course player payload, YouTube Unlisted embeds, lesson completion,
 * protected Microsoft Teams URL access, and student dashboard aggregation.
 * @security Always derives userId from verified session; enforces active Enrollment (and payment for paid courses)
 * before returning Teams links, S3 materials, or video embeds (Admins allowed in Preview Mode).
 */

import { prisma } from '@/lib/prisma';
import { AppError } from '@/lib/api-response';
import { buildYouTubeEmbedUrl } from '@/services/youtube.service';
import type { SessionUser } from '@/types/domain';

export async function enrollStudentInCourse(userId: string, courseId: string) {
  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course || !course.isPublished) {
    throw new AppError('Course is not available for enrollment.', 404, 'COURSE_NOT_AVAILABLE');
  }

  const existing = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId } }
  });
  if (existing) return existing;

  if (course.priceInr > 0) {
    throw new AppError(
      'This is a paid batch. Complete Razorpay checkout to enroll.',
      402,
      'PAYMENT_REQUIRED'
    );
  }

  return prisma.enrollment.create({
    data: { userId, courseId, progressPct: 0 }
  });
}

async function verifyCourseAccess(session: SessionUser, courseId: string) {
  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId: session.userId, courseId } }
  });
  if (!enrollment && session.role !== 'ADMIN') {
    throw new AppError('You must be enrolled in this course to access its content.', 403, 'NOT_ENROLLED');
  }
  return enrollment;
}

export async function getStudentCoursePlayerData(session: SessionUser, courseId: string) {
  const enrollment = await verifyCourseAccess(session, courseId);

  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: {
      teamsSchedule: true,
      quiz: {
        select: {
          id: true,
          title: true,
          timeLimitMinutes: true,
          isEnabled: true,
          _count: { select: { questions: true } }
        }
      },
      modules: {
        orderBy: { orderIndex: 'asc' },
        include: {
          lessons: {
            orderBy: { orderIndex: 'asc' },
            include: { materials: true }
          }
        }
      }
    }
  });

  if (!course) throw new AppError('Course not found.', 404, 'NOT_FOUND');

  const allLessonIds = course.modules.flatMap((m) => m.lessons.map((l) => l.id));
  const completedRows = await prisma.lessonProgress.findMany({
    where: {
      userId: session.userId,
      lessonItemId: { in: allLessonIds },
      isCompleted: true
    },
    select: { lessonItemId: true }
  });
  const completedLessonIds = completedRows.map((r) => r.lessonItemId);

  const certificate = await prisma.certificate.findUnique({
    where: { userId_courseId: { userId: session.userId, courseId } }
  });

  const progressPct = enrollment?.progressPct ?? 0;
  const quizUnlocked =
    Boolean(course.quiz?.isEnabled) &&
    (progressPct >= course.requiredCompletionPct || session.role === 'ADMIN');

  return {
    course: {
      id: course.id,
      slug: course.slug,
      title: course.title,
      batchTag: course.batchTag,
      deliveryMode: course.deliveryMode,
      passingScorePct: course.passingScorePct,
      requiredCompletionPct: course.requiredCompletionPct
    },
    isAdminPreview: !enrollment && session.role === 'ADMIN',
    progressPct,
    lastLessonId: enrollment?.lastLessonId ?? allLessonIds[0] ?? null,
    completedLessonIds,
    teamsSchedule: course.teamsSchedule,
    quiz: course.quiz,
    quizUnlocked,
    certificate,
    modules: course.modules
  };
}

export async function getLessonDetailForStudent(
  session: SessionUser,
  courseId: string,
  lessonId: string
) {
  const enrollment = await verifyCourseAccess(session, courseId);

  const lesson = await prisma.lessonItem.findFirst({
    where: { id: lessonId, module: { courseId } },
    include: { materials: true }
  });
  if (!lesson) throw new AppError('Lesson not found in this course.', 404, 'NOT_FOUND');

  // Track resume-from-last-active-lesson for enrolled students.
  if (enrollment) {
    await prisma.enrollment.update({
      where: { id: enrollment.id },
      data: { lastLessonId: lesson.id }
    });
  }

  const youtubeEmbedUrl =
    lesson.type === 'VIDEO' && lesson.youtubeVideoId
      ? buildYouTubeEmbedUrl(lesson.youtubeVideoId)
      : null;

  const progress = await prisma.lessonProgress.findUnique({
    where: { userId_lessonItemId: { userId: session.userId, lessonItemId: lesson.id } }
  });

  return {
    id: lesson.id,
    moduleId: lesson.moduleId,
    title: lesson.title,
    type: lesson.type,
    orderIndex: lesson.orderIndex,
    contentMarkdown: lesson.contentMarkdown,
    youtubeVideoId: lesson.youtubeVideoId,
    videoDurationSec: lesson.videoDurationSec,
    youtubeEmbedUrl,
    teamsJoinUrl: lesson.teamsJoinUrl,
    teamsSessionAt: lesson.teamsSessionAt?.toISOString() ?? null,
    isCompleted: progress?.isCompleted ?? false,
    materials: lesson.materials
  };
}

export async function toggleLessonCompletion(
  session: SessionUser,
  lessonId: string,
  completed: boolean
) {
  const lesson = await prisma.lessonItem.findUnique({
    where: { id: lessonId },
    include: { module: { select: { courseId: true } } }
  });
  if (!lesson) throw new AppError('Lesson not found.', 404, 'NOT_FOUND');

  const courseId = lesson.module.courseId;
  const enrollment = await verifyCourseAccess(session, courseId);

  const result = await prisma.$transaction(async (tx) => {
    await tx.lessonProgress.upsert({
      where: { userId_lessonItemId: { userId: session.userId, lessonItemId: lessonId } },
      update: { isCompleted: completed, completedAt: completed ? new Date() : null },
      create: {
        userId: session.userId,
        lessonItemId: lessonId,
        isCompleted: completed,
        completedAt: completed ? new Date() : null
      }
    });

    const courseLessons = await tx.lessonItem.findMany({
      where: { module: { courseId } },
      select: { id: true }
    });
    const total = courseLessons.length;
    const completedCount = await tx.lessonProgress.count({
      where: {
        userId: session.userId,
        lessonItemId: { in: courseLessons.map((l) => l.id) },
        isCompleted: true
      }
    });
    const progressPct = total === 0 ? 0 : Math.round((completedCount / total) * 100);

    if (enrollment) {
      await tx.enrollment.update({
        where: { id: enrollment.id },
        data: {
          progressPct,
          completedAt: progressPct === 100 ? new Date() : null
        }
      });
    }

    const course = await tx.course.findUnique({
      where: { id: courseId },
      select: { requiredCompletionPct: true }
    });

    return {
      lessonId,
      isCompleted: completed,
      progressPct,
      quizUnlocked: progressPct >= (course?.requiredCompletionPct ?? 100)
    };
  });

  return result;
}

export async function getProtectedTeamsLink(session: SessionUser, courseId: string) {
  await verifyCourseAccess(session, courseId);
  const schedule = await prisma.teamsSchedule.findUnique({ where: { courseId } });
  if (!schedule || !schedule.isActive) {
    throw new AppError('No active Microsoft Teams live class is scheduled for this course.', 404, 'NO_ACTIVE_SESSION');
  }
  return {
    sessionTitle: schedule.sessionTitle,
    teamsMeetingUrl: schedule.teamsMeetingUrl,
    scheduledAt: schedule.scheduledAt?.toISOString() ?? null
  };
}

export async function getProtectedMaterialDownload(
  session: SessionUser,
  lessonId: string,
  fileId: string
) {
  const material = await prisma.lessonMaterial.findFirst({
    where: { id: fileId, lessonItemId: lessonId },
    include: { lessonItem: { include: { module: { select: { courseId: true } } } } }
  });
  if (!material) throw new AppError('Study material not found.', 404, 'NOT_FOUND');

  await verifyCourseAccess(session, material.lessonItem.module.courseId);
  return {
    id: material.id,
    fileName: material.fileName,
    fileUrl: material.fileUrl,
    fileSizeBytes: material.fileSizeBytes,
    mimeType: material.mimeType
  };
}

export async function getStudentDashboardData(userId: string) {
  const [enrollments, recentAttempts, certificates] = await Promise.all([
    prisma.enrollment.findMany({
      where: { userId },
      orderBy: { enrolledAt: 'desc' },
      include: {
        course: {
          include: {
            teamsSchedule: true,
            _count: { select: { modules: true } }
          }
        }
      }
    }),
    prisma.quizAttempt.findMany({
      where: { userId, submittedAt: { not: null } },
      orderBy: { submittedAt: 'desc' },
      take: 5,
      include: { quiz: { include: { course: { select: { id: true, title: true } } } } }
    }),
    prisma.certificate.findMany({
      where: { userId },
      orderBy: { issuedAt: 'desc' },
      include: { course: { select: { id: true, title: true, batchTag: true } } }
    })
  ]);

  const upcomingTeamsSessions = enrollments
    .filter((e) => e.course.teamsSchedule?.isActive)
    .map((e) => ({
      courseId: e.course.id,
      courseTitle: e.course.title,
      batchTag: e.course.batchTag,
      sessionTitle: e.course.teamsSchedule!.sessionTitle,
      scheduledAt: e.course.teamsSchedule!.scheduledAt?.toISOString() ?? null,
      notes: e.course.teamsSchedule!.notes
    }));

  return { enrollments, upcomingTeamsSessions, recentAttempts, certificates };
}
