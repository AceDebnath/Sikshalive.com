/**
 * @module src/services/course.service
 * @description Public catalog queries, course overview DTOs, and Admin Studio course lifecycle operations.
 * @security Strips teamsMeetingUrl on public overview endpoints unless caller is enrolled.
 */

import { revalidateTag } from 'next/cache';
import { prisma } from '@/lib/prisma';
import { AppError } from '@/lib/api-response';
import { slugifyTitle } from '@/lib/format';
import type { CourseDeliveryMode, SessionUser } from '@/types/domain';

export async function listPublishedCourses(
  filters: { mode?: CourseDeliveryMode; batch?: string },
  session: SessionUser | null
) {
  const courses = await prisma.course.findMany({
    where: {
      isPublished: true,
      deliveryMode: filters.mode ?? undefined,
      batchTag: filters.batch ? { contains: filters.batch, mode: 'insensitive' } : undefined
    },
    orderBy: { createdAt: 'desc' },
    include: {
      modules: {
        include: { _count: { select: { lessons: true } } }
      },
      enrollments: session
        ? { where: { userId: session.userId }, select: { progressPct: true, lastLessonId: true } }
        : false
    }
  });

  return courses.map((c) => {
    const lessonCount = c.modules.reduce((acc, m) => acc + m._count.lessons, 0);
    const enrollment = Array.isArray(c.enrollments) ? c.enrollments[0] : null;
    return {
      id: c.id,
      slug: c.slug,
      title: c.title,
      batchTag: c.batchTag,
      description: c.description,
      thumbnailUrl: c.thumbnailUrl,
      priceInr: c.priceInr,
      deliveryMode: c.deliveryMode,
      passingScorePct: c.passingScorePct,
      requiredCompletionPct: c.requiredCompletionPct,
      moduleCount: c.modules.length,
      lessonCount,
      isEnrolled: Boolean(enrollment),
      progressPct: enrollment?.progressPct ?? 0,
      lastLessonId: enrollment?.lastLessonId ?? null
    };
  });
}

export async function getCourseBySlug(slug: string, session: SessionUser | null) {
  const course = await prisma.course.findUnique({
    where: { slug },
    include: {
      teamsSchedule: true,
      quiz: { select: { id: true, title: true, timeLimitMinutes: true, isEnabled: true, _count: { select: { questions: true } } } },
      modules: {
        orderBy: { orderIndex: 'asc' },
        include: {
          lessons: {
            orderBy: { orderIndex: 'asc' },
            select: {
              id: true,
              title: true,
              type: true,
              orderIndex: true,
              videoDurationSec: true,
              teamsSessionAt: true
            }
          }
        }
      }
    }
  });

  if (!course || (!course.isPublished && session?.role !== 'ADMIN')) {
    throw new AppError('Course not found.', 404, 'NOT_FOUND');
  }

  const enrollment = session
    ? await prisma.enrollment.findUnique({
        where: { userId_courseId: { userId: session.userId, courseId: course.id } }
      })
    : null;

  const canSeePrivateLinks = Boolean(enrollment) || session?.role === 'ADMIN';

  return {
    id: course.id,
    slug: course.slug,
    title: course.title,
    batchTag: course.batchTag,
    description: course.description,
    thumbnailUrl: course.thumbnailUrl,
    priceInr: course.priceInr,
    deliveryMode: course.deliveryMode,
    isPublished: course.isPublished,
    passingScorePct: course.passingScorePct,
    requiredCompletionPct: course.requiredCompletionPct,
    isEnrolled: Boolean(enrollment),
    progressPct: enrollment?.progressPct ?? 0,
    lastLessonId: enrollment?.lastLessonId ?? null,
    // Security rule: Strip teamsMeetingUrl for unenrolled public visitors to prevent link harvesting.
    teamsSchedule: course.teamsSchedule
      ? {
          sessionTitle: course.teamsSchedule.sessionTitle,
          scheduledAt: course.teamsSchedule.scheduledAt?.toISOString() ?? null,
          isActive: course.teamsSchedule.isActive,
          teamsMeetingUrl: canSeePrivateLinks ? course.teamsSchedule.teamsMeetingUrl : null
        }
      : null,
    quiz: course.quiz,
    modules: course.modules
  };
}

export async function createCourseWithModules(input: {
  title: string;
  batchTag: string;
  deliveryMode: CourseDeliveryMode;
  priceInr: number;
  description: string;
  thumbnailUrl?: string | null;
  passingScorePct: number;
  requiredCompletionPct: number;
  moduleCount: number;
}) {
  const slug = slugifyTitle(input.title);

  // Atomically scaffold the course, N numbered modules, and a default quiz shell in one transaction.
  const course = await prisma.$transaction(async (tx) => {
    const created = await tx.course.create({
      data: {
        slug,
        title: input.title,
        batchTag: input.batchTag,
        deliveryMode: input.deliveryMode,
        priceInr: input.priceInr,
        description: input.description,
        thumbnailUrl: input.thumbnailUrl ?? null,
        passingScorePct: input.passingScorePct,
        requiredCompletionPct: input.requiredCompletionPct,
        isPublished: false,
        modules: {
          create: Array.from({ length: input.moduleCount }, (_, idx) => ({
            title: `Module ${idx + 1}`,
            description: '',
            orderIndex: idx
          }))
        },
        quiz: {
          create: {
            title: `${input.title} — Final Assessment`,
            timeLimitMinutes: 20,
            isEnabled: false
          }
        }
      },
      include: { modules: { orderBy: { orderIndex: 'asc' } } }
    });
    return created;
  });

  try {
    revalidateTag('courses');
  } catch {
    // Ignore outside request context
  }
  return course;
}

export async function updateCourseMetadata(
  courseId: string,
  data: Partial<{
    title: string;
    batchTag: string;
    deliveryMode: CourseDeliveryMode;
    priceInr: number;
    description: string;
    thumbnailUrl: string | null;
    passingScorePct: number;
    requiredCompletionPct: number;
    isPublished: boolean;
  }>
) {
  const existing = await prisma.course.findUnique({ where: { id: courseId } });
  if (!existing) throw new AppError('Course not found.', 404, 'NOT_FOUND');

  const updated = await prisma.course.update({ where: { id: courseId }, data });
  try {
    revalidateTag('courses');
  } catch {
    // Ignore outside request context
  }
  return updated;
}

export async function toggleCoursePublishStatus(courseId: string, isPublished: boolean) {
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: {
      modules: true,
      quiz: { include: { _count: { select: { questions: true } } } }
    }
  });
  if (!course) throw new AppError('Course not found.', 404, 'NOT_FOUND');

  // Business rationale: Enforce minimum readiness before publishing—at least 1 module,
  // and if quiz is enabled, at least 1 MCQ question. TEAMS_ONLY courses require zero videos.
  if (isPublished) {
    if (course.modules.length === 0) {
      throw new AppError('Add at least 1 module before publishing this course.', 400, 'READINESS_CHECK_FAILED');
    }
    if (course.quiz?.isEnabled && course.quiz._count.questions === 0) {
      throw new AppError(
        'Final Test is enabled but has 0 questions. Add a question or disable the test first.',
        400,
        'READINESS_CHECK_FAILED'
      );
    }
  }

  const updated = await prisma.course.update({
    where: { id: courseId },
    data: { isPublished }
  });
  try {
    revalidateTag('courses');
  } catch {
    // Ignore outside request context
  }
  return updated;
}

export async function deleteCourseSafely(courseId: string, force = false) {
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: { _count: { select: { certificates: true } } }
  });
  if (!course) throw new AppError('Course not found.', 404, 'NOT_FOUND');

  if (course._count.certificates > 0 && !force) {
    throw new AppError(
      `Cannot delete course because ${course._count.certificates} active certificate(s) have been issued. Pass force=true to override.`,
      409,
      'CERTIFICATES_EXIST'
    );
  }

  await prisma.course.delete({ where: { id: courseId } });
  try {
    revalidateTag('courses');
  } catch {
    // Ignore outside request context
  }
  return { deletedId: courseId };
}

export async function getAdminOverviewStats() {
  const [totalCourses, publishedCourses, teamsOnlyCount, hybridCount, totalStudents, totalEnrollments, totalCertificates, courses] =
    await Promise.all([
      prisma.course.count(),
      prisma.course.count({ where: { isPublished: true } }),
      prisma.course.count({ where: { deliveryMode: 'TEAMS_ONLY' } }),
      prisma.course.count({ where: { deliveryMode: 'RECORDED_AND_LIVE' } }),
      prisma.user.count({ where: { role: 'STUDENT' } }),
      prisma.enrollment.count(),
      prisma.certificate.count(),
      prisma.course.findMany({
        orderBy: { updatedAt: 'desc' },
        include: {
          _count: { select: { modules: true, enrollments: true, certificates: true } }
        }
      })
    ]);

  return {
    metrics: {
      totalCourses,
      publishedCourses,
      draftCourses: totalCourses - publishedCourses,
      teamsOnlyCount,
      hybridCount,
      totalStudents,
      totalEnrollments,
      totalCertificates
    },
    courses
  };
}

export async function getAdminCourseStudioGraph(courseId: string) {
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: {
      teamsSchedule: true,
      modules: {
        orderBy: { orderIndex: 'asc' },
        include: {
          lessons: {
            orderBy: { orderIndex: 'asc' },
            include: { materials: true }
          }
        }
      },
      quiz: {
        include: {
          questions: { orderBy: { orderIndex: 'asc' } }
        }
      }
    }
  });
  if (!course) throw new AppError('Course not found.', 404, 'NOT_FOUND');
  return course;
}
