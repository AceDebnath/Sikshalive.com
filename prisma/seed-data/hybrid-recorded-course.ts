/**
 * @module prisma/seed-data/hybrid-recorded-course
 * @description Seed Course 2 — Hybrid RECORDED_AND_LIVE course (Full-Stack Cloud Engineering Bootcamp).
 * Combines YouTube Unlisted video lessons, downloadable PDF guides, and a weekly Microsoft Teams live doubt session.
 */

import type { SeedCourseInput } from './teams-only-course';

const nextDoubtSession = new Date(Date.now() + 1000 * 60 * 60 * 24 * 2); // 2 days from now

export const hybridRecordedCourseSeed: SeedCourseInput = {
  slug: 'fullstack-cloud-engineering-bootcamp',
  title: 'Full-Stack Cloud Engineering Bootcamp — Next.js, AWS & PostgreSQL',
  batchTag: 'COHORT 2026',
  description:
    'Master production Next.js App Router, Prisma + Amazon RDS connection pooling, YouTube Unlisted HD lecture delivery, Razorpay paid enrollment, and AWS Amplify deployments through recorded lectures and weekly live Microsoft Teams architecture reviews.',
  thumbnailUrl: null,
  priceInr: 1999,
  deliveryMode: 'RECORDED_AND_LIVE',
  isPublished: true,
  passingScorePct: 70,
  requiredCompletionPct: 100,
  teamsSchedule: {
    sessionTitle: 'Weekly Live Architecture & Doubt-Clearing Clinic',
    teamsMeetingUrl: 'https://teams.microsoft.com/l/meetup-join/19%3ameeting_sikshalive_cloud2026%40thread.v2/0',
    scheduledAt: nextDoubtSession,
    isActive: true,
    notes: 'Submit your GitHub PR links in chat 10 minutes before the session for live code review.'
  },
  modules: [
    {
      title: 'Module 1: Next.js 14 App Router & 4-Layer Architecture',
      description: 'Server Components, Zod validation boundaries, and clean service-layer separation.',
      lessons: [
        {
          title: 'Lecture 01: Designing Modular Next.js Route Handlers & Services',
          type: 'VIDEO',
          youtubeVideoId: 'M7lc1UVf-VE',
          videoDurationSec: 1845,
          contentMarkdown:
            '### Key Takeaways\n- Keep route handlers thin: authenticate, validate with Zod, delegate to `src/services/*.service.ts`.\n- Enforce strict TypeScript types end-to-end with zero `any`.',
          materials: [
            {
              fileName: 'Module_01_Architecture_Slides.pdf',
              fileUrl: 'https://cdn.sikshalive.in/materials/cloud-m01-slides.pdf',
              fileSizeBytes: 2621440,
              mimeType: 'application/pdf'
            }
          ]
        },
        {
          title: 'Reference Guide: 4-Layer Backend Checklist',
          type: 'STUDY_MATERIAL',
          contentMarkdown:
            '### Architecture Review Checklist\nUse this PDF checklist during PR reviews to prevent database logic from leaking into React components.',
          materials: [
            {
              fileName: 'Four_Layer_Backend_Checklist.pdf',
              fileUrl: 'https://cdn.sikshalive.in/materials/cloud-4layer-checklist.pdf',
              fileSizeBytes: 768000,
              mimeType: 'application/pdf'
            }
          ]
        }
      ]
    },
    {
      title: 'Module 2: Amazon RDS PostgreSQL & Connection Pooling',
      description: 'Sizing db.t4g.micro for 10,000 students without exhausting max_connections.',
      lessons: [
        {
          title: 'Lecture 02: Prisma Singleton & Bounded Connection Pools',
          type: 'VIDEO',
          youtubeVideoId: 'M7lc1UVf-VE',
          videoDurationSec: 2130,
          contentMarkdown:
            '### Connection Math\nConfigure `?connection_limit=5&pool_timeout=15` in `DATABASE_URL` and pair with Next.js tag-based caching to stay well inside 85 connections on `db.t4g.micro`.'
        }
      ]
    },
    {
      title: 'Module 3: YouTube Unlisted Delivery & Live Architecture Review',
      description: 'Embedding YouTube Unlisted lectures with privacy-enhanced playback and interactive Q&A on Microsoft Teams.',
      lessons: [
        {
          title: 'Lecture 03: Embedding YouTube Unlisted Lectures Without Egress Cost',
          type: 'VIDEO',
          youtubeVideoId: 'M7lc1UVf-VE',
          videoDurationSec: 1620,
          contentMarkdown:
            '### Video Delivery\nSet uploaded lecture videos to **Unlisted** on YouTube Studio and embed via `youtube-nocookie.com` inside the enrolled student classroom.'
        },
        {
          title: 'Live Doubt Session: Production AWS Budget & Cutover Q&A',
          type: 'TEAMS_SESSION',
          teamsJoinUrl: 'https://teams.microsoft.com/l/meetup-join/19%3ameeting_sikshalive_cloud2026_live%40thread.v2/0',
          teamsSessionAt: nextDoubtSession,
          contentMarkdown:
            '### Live Session Agenda\n- Live walkthrough of AWS Amplify custom domain CNAME + ACM SSL.\n- Reviewing AWS Budgets $50 and $85 alert triggers.'
        }
      ]
    }
  ],
  quiz: {
    title: 'Full-Stack Cloud Engineering — Final Assessment',
    timeLimitMinutes: 20,
    isEnabled: true,
    questions: [
      {
        prompt: 'Why does SikshaLive use YouTube Unlisted embeds instead of storing raw MP4 files on Amazon S3?',
        options: [
          'S3 cannot store MP4 files larger than 10 MB',
          'To get free unlimited video hosting and adaptive streaming without AWS video egress costs',
          'CloudFront does not support HTTPS',
          'Prisma only connects to YouTube'
        ],
        correctIndex: 1,
        points: 20
      },
      {
        prompt: 'Approximately how many default max_connections does an Amazon RDS db.t4g.micro (1 GB RAM) PostgreSQL instance allow?',
        options: ['10', '85', '1,000', '10,000'],
        correctIndex: 1,
        points: 20
      },
      {
        prompt: 'How does SikshaLive verify Razorpay payments before unlocking a paid course?',
        options: [
          'Trusting a query parameter from the browser',
          'Checking HMAC-SHA256 signature on the server using RAZORPAY_KEY_SECRET',
          'Sending an email to the admin',
          'Storing the card number in localStorage'
        ],
        correctIndex: 1,
        points: 20
      },
      {
        prompt: 'Where must quiz grading and timer enforcement happen to prevent client-side cheating?',
        options: ['In browser localStorage', 'In a React useEffect hook', 'Authoritatively on the server using PostgreSQL startedAt', 'Inside CSS media queries'],
        correctIndex: 2,
        points: 20
      },
      {
        prompt: 'How should private S3 study PDFs be served to enrolled students?',
        options: [
          'Making the entire S3 bucket public-read',
          'Through CloudFront with Origin Access Control (OAC) and Content-Disposition: attachment',
          'Emailing attachments manually',
          'Storing raw PDFs as Base64 in PostgreSQL'
        ],
        correctIndex: 1,
        points: 20
      }
    ]
  }
};
