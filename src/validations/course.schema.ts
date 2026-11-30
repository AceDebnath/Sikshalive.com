/**
 * @module src/validations/course.schema
 * @description Zod schemas for Course creation, metadata updates, publishing, and Teams schedules.
 */

import { z } from 'zod';

const safeHttpsUrl = z
  .string()
  .trim()
  .url('Enter a valid HTTPS URL')
  .refine((val) => val.startsWith('https://') || val.startsWith('http://localhost'), 'URL must use https://');

export const deliveryModeSchema = z.enum(['TEAMS_ONLY', 'RECORDED_AND_LIVE']);

export const createCourseSchema = z.object({
  title: z.string().trim().min(3, 'Course title is required').max(160),
  batchTag: z.string().trim().min(2, 'Batch tag is required').max(40),
  deliveryMode: deliveryModeSchema.default('RECORDED_AND_LIVE'),
  priceInr: z.coerce.number().int().min(0, 'Price cannot be negative').max(500000).default(0),
  description: z.string().trim().min(10, 'Description must be at least 10 characters').max(5000),
  thumbnailUrl: safeHttpsUrl.nullable().optional().or(z.literal('')).transform((v) => v || null),
  passingScorePct: z.coerce.number().int().min(10).max(100).default(70),
  requiredCompletionPct: z.coerce.number().int().min(0).max(100).default(100),
  moduleCount: z.coerce.number().int().min(1).max(20).default(3)
});

export const updateCourseSchema = z.object({
  title: z.string().trim().min(3).max(160).optional(),
  batchTag: z.string().trim().min(2).max(40).optional(),
  deliveryMode: deliveryModeSchema.optional(),
  priceInr: z.coerce.number().int().min(0).max(500000).optional(),
  description: z.string().trim().min(10).max(5000).optional(),
  thumbnailUrl: safeHttpsUrl.nullable().optional().or(z.literal('')).transform((v) => (v === '' ? null : v)),
  passingScorePct: z.coerce.number().int().min(10).max(100).optional(),
  requiredCompletionPct: z.coerce.number().int().min(0).max(100).optional(),
  isPublished: z.boolean().optional()
});

export const publishStatusSchema = z.object({
  isPublished: z.boolean()
});

export const teamsScheduleSchema = z.object({
  sessionTitle: z.string().trim().min(3, 'Session topic is required').max(200),
  teamsMeetingUrl: z
    .string()
    .trim()
    .url('Enter a valid HTTPS Microsoft Teams URL')
    .refine(
      (val) =>
        val.startsWith('https://teams.microsoft.com/') ||
        val.startsWith('https://teams.live.com/'),
      'URL must start with https://teams.microsoft.com/ or https://teams.live.com/'
    ),
  scheduledAt: z.string().datetime().nullable().optional(),
  isActive: z.boolean().default(true),
  notes: z.string().max(2000).nullable().optional()
});
