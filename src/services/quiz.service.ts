/**
 * @module src/services/quiz.service
 * @description Timed Final Assessment engine, server-side anti-cheat grading, and Admin quiz CRUD.
 * @security Never returns correctIndex in /quiz/start; enforces authoritative server-side timer
 * against PostgreSQL startedAt with a 15-second network grace buffer.
 */

import { prisma } from '@/lib/prisma';
import { AppError } from '@/lib/api-response';
import { generateCertificateCode } from '@/lib/format';
import type { SessionUser } from '@/types/domain';

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export async function getCourseSummaryForTest(session: SessionUser, courseId: string) {
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    select: { id: true, title: true }
  });
  if (!course) return null;

  if (session.role !== 'ADMIN') {
    const enrollment = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: session.userId, courseId } },
      select: { id: true }
    });
    if (!enrollment) return null;
  }

  return course;
}

export async function startStudentQuizAttempt(session: SessionUser, courseId: string) {
  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId: session.userId, courseId } }
  });
  if (!enrollment && session.role !== 'ADMIN') {
    throw new AppError('You must be enrolled in this course to take the Final Test.', 403, 'NOT_ENROLLED');
  }

  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: {
      quiz: {
        include: { questions: { orderBy: { orderIndex: 'asc' } } }
      }
    }
  });
  if (!course || !course.quiz || !course.quiz.isEnabled) {
    throw new AppError('Final Assessment is not enabled for this course.', 404, 'QUIZ_DISABLED');
  }
  if (course.quiz.questions.length === 0) {
    throw new AppError('This assessment has no questions configured yet.', 400, 'NO_QUESTIONS');
  }

  const progressPct = enrollment?.progressPct ?? 0;
  if (session.role !== 'ADMIN' && progressPct < course.requiredCompletionPct) {
    throw new AppError(
      `Complete at least ${course.requiredCompletionPct}% of the course to unlock the Final Test (current: ${progressPct}%).`,
      403,
      'PROGRESS_THRESHOLD_NOT_MET'
    );
  }

  // Edge-case resilience: Resume an existing unsubmitted, non-expired attempt on browser refresh
  // so students cannot reset their countdown timer by refreshing the page.
  const limitMs = course.quiz.timeLimitMinutes * 60 * 1000;
  const activeAttempt = await prisma.quizAttempt.findFirst({
    where: { quizId: course.quiz.id, userId: session.userId, submittedAt: null },
    orderBy: { startedAt: 'desc' }
  });

  let attempt = activeAttempt;
  if (activeAttempt && Date.now() - activeAttempt.startedAt.getTime() > limitMs) {
    await prisma.quizAttempt.update({
      where: { id: activeAttempt.id },
      data: { submittedAt: new Date(), scorePct: 0, passed: false }
    });
    attempt = null;
  }

  if (!attempt) {
    attempt = await prisma.quizAttempt.create({
      data: {
        quizId: course.quiz.id,
        userId: session.userId,
        startedAt: new Date()
      }
    });
  }

  const elapsedSec = Math.floor((Date.now() - attempt.startedAt.getTime()) / 1000);
  const remainingSeconds = Math.max(0, course.quiz.timeLimitMinutes * 60 - elapsedSec);

  // Security rule: Explicitly project fields and strip correctIndex so answers never leak in DevTools.
  const sanitizedQuestions = shuffleArray(
    course.quiz.questions.map((q) => ({
      id: q.id,
      prompt: q.prompt,
      options: Array.isArray(q.options) ? (q.options as string[]) : [],
      points: q.points,
      orderIndex: q.orderIndex
    }))
  );

  return {
    attemptId: attempt.id,
    quizTitle: course.quiz.title,
    passingScorePct: course.passingScorePct,
    timeLimitMinutes: course.quiz.timeLimitMinutes,
    startedAt: attempt.startedAt.toISOString(),
    remainingSeconds,
    questions: sanitizedQuestions
  };
}

export async function submitStudentQuizAttempt(
  session: SessionUser,
  courseId: string,
  attemptId: string,
  answers: Record<string, number>
) {
  const attempt = await prisma.quizAttempt.findUnique({
    where: { id: attemptId },
    include: {
      quiz: {
        include: {
          course: true,
          questions: { orderBy: { orderIndex: 'asc' } }
        }
      }
    }
  });

  if (!attempt || attempt.userId !== session.userId || attempt.quiz.courseId !== courseId) {
    throw new AppError('Quiz attempt not found.', 404, 'ATTEMPT_NOT_FOUND');
  }
  if (attempt.submittedAt) {
    throw new AppError('This quiz attempt has already been submitted.', 409, 'ALREADY_SUBMITTED');
  }

  // Business rationale: Add a 15-second grace buffer beyond timeLimitMinutes to account for
  // client auto-submit network latency on Indian mobile connections while blocking timer tampering.
  const elapsedSeconds = (Date.now() - attempt.startedAt.getTime()) / 1000;
  const maxAllowedSeconds = attempt.quiz.timeLimitMinutes * 60 + 15;
  if (elapsedSeconds > maxAllowedSeconds) {
    await prisma.quizAttempt.update({
      where: { id: attempt.id },
      data: { submittedAt: new Date(), scorePct: 0, passed: false, answersJson: answers }
    });
    throw new AppError('Time limit exceeded. Your submission was rejected.', 400, 'TIME_EXPIRED');
  }

  let earnedPoints = 0;
  let totalPoints = 0;
  const review = attempt.quiz.questions.map((q) => {
    totalPoints += q.points;
    const selectedIndex = answers[q.id];
    const isCorrect = selectedIndex === q.correctIndex;
    if (isCorrect) earnedPoints += q.points;
    return {
      questionId: q.id,
      prompt: q.prompt,
      options: Array.isArray(q.options) ? (q.options as string[]) : [],
      selectedIndex: selectedIndex ?? null,
      correctIndex: q.correctIndex,
      isCorrect,
      points: q.points
    };
  });

  const scorePct = totalPoints === 0 ? 0 : Math.round((earnedPoints / totalPoints) * 100);
  const passed = scorePct >= attempt.quiz.course.passingScorePct;

  const result = await prisma.$transaction(async (tx) => {
    const claimed = await tx.quizAttempt.updateMany({
      where: { id: attempt.id, submittedAt: null },
      data: {
        submittedAt: new Date(),
        scorePct,
        passed,
        answersJson: answers
      }
    });
    if (claimed.count === 0) {
      throw new AppError('This quiz attempt has already been submitted.', 409, 'ALREADY_SUBMITTED');
    }

    const updatedAttempt = await tx.quizAttempt.findUniqueOrThrow({ where: { id: attempt.id } });

    let certificate = await tx.certificate.findUnique({
      where: { userId_courseId: { userId: session.userId, courseId } }
    });

    if (passed && !certificate) {
      certificate = await tx.certificate.create({
        data: {
          certificateCode: generateCertificateCode(),
          userId: session.userId,
          courseId,
          scorePct
        }
      });
    }

    return { updatedAttempt, certificate };
  });

  return {
    attemptId: result.updatedAttempt.id,
    scorePct,
    passingScorePct: attempt.quiz.course.passingScorePct,
    earnedPoints,
    totalPoints,
    passed,
    certificate: result.certificate,
    review
  };
}

export async function upsertQuizSettings(
  courseId: string,
  input: { title?: string; timeLimitMinutes?: number; isEnabled?: boolean }
) {
  const course = await prisma.course.findUnique({ where: { id: courseId } });
  if (!course) throw new AppError('Course not found.', 404, 'NOT_FOUND');

  return prisma.quiz.upsert({
    where: { courseId },
    update: input,
    create: {
      courseId,
      title: input.title ?? `${course.title} — Final Assessment`,
      timeLimitMinutes: input.timeLimitMinutes ?? 20,
      isEnabled: input.isEnabled ?? true
    },
    include: { questions: { orderBy: { orderIndex: 'asc' } } }
  });
}

export async function addQuizQuestion(
  courseId: string,
  input: { prompt: string; options: [string, string, string, string]; correctIndex: number; points: number }
) {
  const quiz = await upsertQuizSettings(courseId, {});
  const maxQ = await prisma.question.aggregate({
    where: { quizId: quiz.id },
    _max: { orderIndex: true }
  });
  return prisma.question.create({
    data: {
      quizId: quiz.id,
      prompt: input.prompt,
      options: input.options,
      correctIndex: input.correctIndex,
      points: input.points,
      orderIndex: (maxQ._max.orderIndex ?? -1) + 1
    }
  });
}

export async function updateQuizQuestion(
  courseId: string,
  questionId: string,
  input: Partial<{ prompt: string; options: [string, string, string, string]; correctIndex: number; points: number }>
) {
  const question = await prisma.question.findFirst({
    where: { id: questionId, quiz: { courseId } }
  });
  if (!question) throw new AppError('Question not found.', 404, 'NOT_FOUND');

  return prisma.question.update({
    where: { id: questionId },
    data: input
  });
}

export async function deleteQuizQuestion(courseId: string, questionId: string) {
  const question = await prisma.question.findFirst({
    where: { id: questionId, quiz: { courseId } }
  });
  if (!question) throw new AppError('Question not found.', 404, 'NOT_FOUND');

  await prisma.question.delete({ where: { id: questionId } });
  return { deletedQuestionId: questionId };
}
