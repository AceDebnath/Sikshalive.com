/**
 * @module src/services/certificate.service
 * @description Certificate retrieval, public credential verification, and Admin ledger/revocation controls.
 * @security Public verification exposes only student fullName, course title, score, and issue date—never email or password.
 */

import { prisma } from '@/lib/prisma';
import { AppError } from '@/lib/api-response';
import { generateCertificateCode } from '@/lib/format';
import type { SessionUser } from '@/types/domain';

export async function getCertificateForViewer(certIdOrCode: string, session: SessionUser | null) {
  const cert = await prisma.certificate.findFirst({
    where: { OR: [{ id: certIdOrCode }, { certificateCode: certIdOrCode }] },
    include: {
      user: { select: { id: true, fullName: true } },
      course: { select: { id: true, title: true, batchTag: true, deliveryMode: true } }
    }
  });

  if (!cert) throw new AppError('Certificate not found.', 404, 'NOT_FOUND');

  if (!session) {
    throw new AppError('Authentication required to view this certificate.', 401, 'UNAUTHORIZED');
  }

  if (session.role !== 'ADMIN' && cert.userId !== session.userId) {
    throw new AppError('You do not have permission to view this private certificate.', 403, 'FORBIDDEN');
  }

  return {
    id: cert.id,
    certificateCode: cert.certificateCode,
    studentName: cert.user.fullName,
    courseTitle: cert.course.title,
    batchTag: cert.course.batchTag,
    deliveryMode: cert.course.deliveryMode,
    scorePct: cert.scorePct,
    issuedAt: cert.issuedAt.toISOString()
  };
}

export async function verifyPublicCertificate(certCodeOrId: string) {
  const cert = await prisma.certificate.findFirst({
    where: { OR: [{ certificateCode: certCodeOrId }, { id: certCodeOrId }] },
    include: {
      user: { select: { fullName: true } },
      course: { select: { title: true, batchTag: true, deliveryMode: true } }
    }
  });

  if (!cert) return null;

  return {
    verified: true,
    certificateCode: cert.certificateCode,
    studentName: cert.user.fullName,
    courseTitle: cert.course.title,
    batchTag: cert.course.batchTag,
    deliveryMode: cert.course.deliveryMode,
    scorePct: cert.scorePct,
    issuedAt: cert.issuedAt.toISOString()
  };
}

export async function getAdminStudentsLedger() {
  const enrollments = await prisma.enrollment.findMany({
    orderBy: { enrolledAt: 'desc' },
    include: {
      user: { select: { id: true, fullName: true, email: true } },
      course: { select: { id: true, title: true, batchTag: true, deliveryMode: true } }
    }
  });

  const [certificates, attempts] = await Promise.all([
    prisma.certificate.findMany(),
    prisma.quizAttempt.findMany({
      where: { submittedAt: { not: null } },
      include: { quiz: { select: { courseId: true } } },
      orderBy: { submittedAt: 'desc' }
    })
  ]);

  return enrollments.map((enr) => {
    const cert = certificates.find((c) => c.userId === enr.userId && c.courseId === enr.courseId) ?? null;
    const courseAttempts = attempts.filter(
      (a) => a.userId === enr.userId && a.quiz.courseId === enr.courseId
    );
    const bestScore = courseAttempts.reduce<number | null>(
      (best, a) => (a.scorePct !== null && (best === null || a.scorePct > best) ? a.scorePct : best),
      null
    );
    return {
      enrollmentId: enr.id,
      userId: enr.user.id,
      studentName: enr.user.fullName,
      studentEmail: enr.user.email,
      courseId: enr.course.id,
      courseTitle: enr.course.title,
      batchTag: enr.course.batchTag,
      deliveryMode: enr.course.deliveryMode,
      progressPct: enr.progressPct,
      enrolledAt: enr.enrolledAt.toISOString(),
      attemptCount: courseAttempts.length,
      bestScorePct: bestScore,
      certificate: cert
        ? { id: cert.id, certificateCode: cert.certificateCode, scorePct: cert.scorePct, issuedAt: cert.issuedAt.toISOString() }
        : null
    };
  });
}

export async function revokeCertificate(certificateId: string) {
  const existing = await prisma.certificate.findUnique({ where: { id: certificateId } });
  if (!existing) throw new AppError('Certificate not found.', 404, 'NOT_FOUND');
  await prisma.certificate.delete({ where: { id: certificateId } });
  return { revokedId: certificateId };
}

export async function reissueCertificate(userId: string, courseId: string, scorePct: number) {
  return prisma.certificate.upsert({
    where: { userId_courseId: { userId, courseId } },
    update: { certificateCode: generateCertificateCode(), scorePct, issuedAt: new Date() },
    create: { certificateCode: generateCertificateCode(), userId, courseId, scorePct }
  });
}
