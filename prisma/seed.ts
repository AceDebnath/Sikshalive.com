/**
 * @module prisma/seed
 * @description Idempotent dual-mode database seeder for SikshaLive.
 * Populates an Admin account, a Student account, a zero-video TEAMS_ONLY course,
 * a hybrid RECORDED_AND_LIVE course, and an initial enrollment for immediate testing.
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { teamsOnlyCourseSeed, type SeedCourseInput } from './seed-data/teams-only-course';
import { hybridRecordedCourseSeed } from './seed-data/hybrid-recorded-course';

const prisma = new PrismaClient();

async function seedCourse(data: SeedCourseInput): Promise<string> {
  const existing = await prisma.course.findUnique({ where: { slug: data.slug } });
  if (existing) {
    console.log(`Course already exists, skipping: ${data.slug}`);
    return existing.id;
  }

  const course = await prisma.course.create({
    data: {
      slug: data.slug,
      title: data.title,
      batchTag: data.batchTag,
      description: data.description,
      thumbnailUrl: data.thumbnailUrl,
      priceInr: data.priceInr,
      deliveryMode: data.deliveryMode,
      isPublished: data.isPublished,
      passingScorePct: data.passingScorePct,
      requiredCompletionPct: data.requiredCompletionPct,
      teamsSchedule: {
        create: data.teamsSchedule
      },
      modules: {
        create: data.modules.map((mod, mIdx) => ({
          title: mod.title,
          description: mod.description,
          orderIndex: mIdx,
          lessons: {
            create: mod.lessons.map((lesson, lIdx) => ({
              title: lesson.title,
              type: lesson.type,
              orderIndex: lIdx,
              contentMarkdown: lesson.contentMarkdown,
              youtubeVideoId: lesson.youtubeVideoId ?? null,
              videoDurationSec: lesson.videoDurationSec ?? null,
              teamsJoinUrl: lesson.teamsJoinUrl ?? null,
              teamsSessionAt: lesson.teamsSessionAt ?? null,
              materials: lesson.materials
                ? { create: lesson.materials }
                : undefined
            }))
          }
        }))
      },
      quiz: {
        create: {
          title: data.quiz.title,
          timeLimitMinutes: data.quiz.timeLimitMinutes,
          isEnabled: data.quiz.isEnabled,
          questions: {
            create: data.quiz.questions.map((q, qIdx) => ({
              prompt: q.prompt,
              options: q.options,
              correctIndex: q.correctIndex,
              points: q.points,
              orderIndex: qIdx
            }))
          }
        }
      }
    }
  });

  console.log(`Seeded course [${data.deliveryMode}]: ${course.title}`);
  return course.id;
}

async function main(): Promise<void> {
  if (process.env.NODE_ENV === 'production' && process.env.ALLOW_PROD_SEED !== 'true') {
    throw new Error(
      'Refusing to seed demo accounts in production without ALLOW_PROD_SEED=true. Use `npm run admin:update` to manage production admin credentials.'
    );
  }

  console.log('Starting SikshaLive dual-mode seed...');

  const adminEmail = (process.env.SEED_ADMIN_EMAIL || 'admin@sikshalive.in').trim().toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin@Siksha2026';
  const adminHash = await bcrypt.hash(adminPassword, 12);
  const studentHash = await bcrypt.hash('Student@Siksha2026', 12);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      fullName: 'SikshaLive Admin',
      passwordHash: adminHash,
      role: 'ADMIN'
    }
  });

  const student = await prisma.user.upsert({
    where: { email: 'student@sikshalive.in' },
    update: {},
    create: {
      email: 'student@sikshalive.in',
      fullName: 'Aarav Sharma',
      passwordHash: studentHash,
      role: 'STUDENT'
    }
  });

  const teamsCourseId = await seedCourse(teamsOnlyCourseSeed);
  await seedCourse(hybridRecordedCourseSeed);

  // Pre-enroll demo student in the TEAMS_ONLY batch so /dashboard immediately shows an active course + live banner
  await prisma.enrollment.upsert({
    where: { userId_courseId: { userId: student.id, courseId: teamsCourseId } },
    update: {},
    create: {
      userId: student.id,
      courseId: teamsCourseId,
      progressPct: 0
    }
  });

  console.log(`Seed complete! Admin: ${admin.email} | Student: ${student.email}`);
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
