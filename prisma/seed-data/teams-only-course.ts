/**
 * @module prisma/seed-data/teams-only-course
 * @description Seed Course 1 — Zero-video TEAMS_ONLY batch course (JEE Physics Crash Batch 2026).
 * Validates that courses without YouTube Unlisted video IDs operate seamlessly.
 */

import type { DeliveryMode, LessonType } from '@prisma/client';

export interface SeedLessonInput {
  title: string;
  type: LessonType;
  contentMarkdown: string;
  youtubeVideoId?: string | null;
  videoDurationSec?: number | null;
  teamsJoinUrl?: string | null;
  teamsSessionAt?: Date | null;
  materials?: Array<{
    fileName: string;
    fileUrl: string;
    fileSizeBytes: number;
    mimeType: string;
  }>;
}

export interface SeedCourseInput {
  slug: string;
  title: string;
  batchTag: string;
  description: string;
  thumbnailUrl: string | null;
  priceInr: number;
  deliveryMode: DeliveryMode;
  isPublished: boolean;
  passingScorePct: number;
  requiredCompletionPct: number;
  teamsSchedule: {
    sessionTitle: string;
    teamsMeetingUrl: string;
    scheduledAt: Date;
    isActive: boolean;
    notes: string;
  };
  modules: Array<{
    title: string;
    description: string;
    lessons: SeedLessonInput[];
  }>;
  quiz: {
    title: string;
    timeLimitMinutes: number;
    isEnabled: boolean;
    questions: Array<{
      prompt: string;
      options: [string, string, string, string];
      correctIndex: number;
      points: number;
    }>;
  };
}

const upcomingClassTime = new Date(Date.now() + 1000 * 60 * 60 * 3); // 3 hours from now

export const teamsOnlyCourseSeed: SeedCourseInput = {
  slug: 'jee-physics-crash-batch-2026',
  title: 'JEE Physics Crash Batch 2026 — Rotational Dynamics & Gravitation',
  batchTag: 'LAKSHYA 2026',
  description:
    'High-intensity live batch delivered on Microsoft Teams with daily handwritten formula sheets, JEE Advanced PYQ problem sets, and a timed final certification exam. Zero heavy video buffering—built for mobile data.',
  thumbnailUrl: null,
  priceInr: 0,
  deliveryMode: 'TEAMS_ONLY',
  isPublished: true,
  passingScorePct: 70,
  requiredCompletionPct: 80,
  teamsSchedule: {
    sessionTitle: 'Live Lecture 04: Rolling Motion on Inclined Planes & PYQs',
    teamsMeetingUrl: 'https://teams.microsoft.com/l/meetup-join/19%3ameeting_sikshalive_jee2026%40thread.v2/0',
    scheduledAt: upcomingClassTime,
    isActive: true,
    notes: 'Bring your Rotational Dynamics DPP Sheet #2. We will solve 12 JEE Advanced problems live.'
  },
  modules: [
    {
      title: 'Module 1: Moment of Inertia & Parallel Axis Theorem',
      description: 'Core rigid body definitions, standard geometries, and rapid calculation tricks.',
      lessons: [
        {
          title: 'Live Class 01: Calculating Moment of Inertia for Continuous Bodies',
          type: 'TEAMS_SESSION',
          teamsJoinUrl: 'https://teams.microsoft.com/l/meetup-join/19%3ameeting_sikshalive_jee2026_m1%40thread.v2/0',
          teamsSessionAt: upcomingClassTime,
          contentMarkdown:
            '### Session Objectives\n- Derive Moment of Inertia for rod, ring, disc, hollow & solid sphere.\n- Apply Parallel and Perpendicular Axis Theorems under exam time pressure.\n- Solve 5 classic JEE Main cavity problems.',
          materials: [
            {
              fileName: 'Lecture_01_Moment_of_Inertia_Notes.pdf',
              fileUrl: 'https://cdn.sikshalive.in/materials/jee-physics-l01-notes.pdf',
              fileSizeBytes: 1887436,
              mimeType: 'application/pdf'
            }
          ]
        },
        {
          title: 'Formula Sheet: Standard Rigid Body Inertia Table',
          type: 'STUDY_MATERIAL',
          contentMarkdown:
            '### Quick Revision Summary\nDownload the high-contrast printable PDF below and memorize the radius of gyration ($k$) for all 8 standard geometries before the live problem-solving session.',
          materials: [
            {
              fileName: 'Rotational_Inertia_Formula_Sheet.pdf',
              fileUrl: 'https://cdn.sikshalive.in/materials/jee-physics-formula-sheet.pdf',
              fileSizeBytes: 942080,
              mimeType: 'application/pdf'
            }
          ]
        }
      ]
    },
    {
      title: 'Module 2: Torque, Angular Momentum & Pure Rolling',
      description: 'Conservation of angular momentum, instantaneous axis of rotation, and friction in rolling.',
      lessons: [
        {
          title: 'Live Class 02: Pure Rolling & Combined Translational-Rotational Motion',
          type: 'TEAMS_SESSION',
          teamsJoinUrl: 'https://teams.microsoft.com/l/meetup-join/19%3ameeting_sikshalive_jee2026_m2%40thread.v2/0',
          teamsSessionAt: new Date(Date.now() + 1000 * 60 * 60 * 27),
          contentMarkdown:
            '### Session Objectives\n- Understand the condition $v_{cm} = \\omega R$ and direction of static friction.\n- Master Instantaneous Axis of Rotation (IAOR) shortcuts for JEE Advanced.',
          materials: [
            {
              fileName: 'Lecture_02_Pure_Rolling_DPP.pdf',
              fileUrl: 'https://cdn.sikshalive.in/materials/jee-physics-l02-dpp.pdf',
              fileSizeBytes: 2306867,
              mimeType: 'application/pdf'
            }
          ]
        }
      ]
    },
    {
      title: 'Module 3: Universal Gravitation & Orbital Mechanics',
      description: 'Kepler laws, gravitational potential energy, escape velocity, and geostationary satellites.',
      lessons: [
        {
          title: 'Live Class 03: Satellite Orbits & Escape Velocity Mastery',
          type: 'TEAMS_SESSION',
          teamsJoinUrl: 'https://teams.microsoft.com/l/meetup-join/19%3ameeting_sikshalive_jee2026_m3%40thread.v2/0',
          teamsSessionAt: new Date(Date.now() + 1000 * 60 * 60 * 51),
          contentMarkdown:
            '### Session Objectives\n- Relate kinetic, potential, and total mechanical energy of orbiting satellites.\n- Derive escape velocity from planets with variable density profiles.'
        },
        {
          title: 'Gravitation 25-Year JEE PYQ Bank (Solved)',
          type: 'STUDY_MATERIAL',
          contentMarkdown:
            '### Practice Instructions\nAttempt all 20 questions in 45 minutes before checking the annotated solutions at the end of the PDF.',
          materials: [
            {
              fileName: 'Gravitation_PYQ_Solved_Bank.pdf',
              fileUrl: 'https://cdn.sikshalive.in/materials/jee-gravitation-pyq.pdf',
              fileSizeBytes: 3145728,
              mimeType: 'application/pdf'
            }
          ]
        }
      ]
    }
  ],
  quiz: {
    title: 'JEE Physics Crash Batch — Final Certification Test',
    timeLimitMinutes: 15,
    isEnabled: true,
    questions: [
      {
        prompt: 'What is the moment of inertia of a uniform solid sphere of mass M and radius R about its diameter?',
        options: ['(1/2) MR^2', '(2/5) MR^2', '(2/3) MR^2', '(1/3) MR^2'],
        correctIndex: 1,
        points: 20
      },
      {
        prompt: 'For a body undergoing pure rolling without slipping on a stationary flat surface, the velocity of the point of contact is:',
        options: ['2v', 'v', 'Zero', 'v/2'],
        correctIndex: 2,
        points: 20
      },
      {
        prompt: 'If no external torque acts on a rigid body system, which physical quantity remains conserved?',
        options: ['Linear momentum', 'Angular momentum', 'Kinetic energy', 'Angular acceleration'],
        correctIndex: 1,
        points: 20
      },
      {
        prompt: 'What is the ratio of escape velocity to orbital velocity just above a planet surface?',
        options: ['1 : 2', '2 : 1', 'sqrt(2) : 1', '1 : sqrt(2)'],
        correctIndex: 2,
        points: 20
      },
      {
        prompt: 'According to Kepler’s Third Law, the square of the orbital period T is proportional to which power of the semi-major axis a?',
        options: ['a^1', 'a^2', 'a^3', 'a^(3/2)'],
        correctIndex: 2,
        points: 20
      }
    ]
  }
};
