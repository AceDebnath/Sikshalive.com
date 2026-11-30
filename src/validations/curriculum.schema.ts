/**
 * @module src/validations/curriculum.schema
 * @description Zod schemas for modules, polymorphic lesson items, materials, and drag/button reordering.
 */

import { z } from 'zod';

export const lessonTypeSchema = z.enum(['VIDEO', 'TEAMS_SESSION', 'STUDY_MATERIAL']);

export const createModuleSchema = z.object({
  title: z.string().trim().min(2, 'Module title is required').max(160),
  description: z.string().max(1000).nullable().optional()
});

export const updateModuleSchema = createModuleSchema.partial();

export const reorderModulesSchema = z.object({
  orderedModuleIds: z.array(z.string().min(1)).min(1)
});

const safeHttpsUrl = z
  .string()
  .trim()
  .url('Enter a valid HTTPS URL')
  .refine((val) => val.startsWith('https://') || val.startsWith('http://localhost'), 'URL must use https://');

export const materialInputSchema = z.object({
  fileName: z.string().trim().min(1).max(255),
  fileUrl: safeHttpsUrl,
  fileSizeBytes: z.coerce.number().int().min(1),
  mimeType: z.string().min(3).max(100)
});

export const createLessonSchema = z.object({
  title: z.string().trim().min(2, 'Lesson title is required').max(200),
  type: lessonTypeSchema,
  contentMarkdown: z.string().max(20000).nullable().optional(),
  youtubeVideoId: z.string().trim().max(300).nullable().optional(),
  videoDurationSec: z.coerce.number().int().min(0).nullable().optional(),
  teamsJoinUrl: safeHttpsUrl.nullable().optional().or(z.literal('')),
  teamsSessionAt: z.string().datetime().nullable().optional(),
  materials: z.array(materialInputSchema).optional()
});

export const updateLessonSchema = createLessonSchema.partial();

export const reorderLessonsSchema = z.object({
  targetModuleId: z.string().min(1),
  orderedLessonIds: z.array(z.string().min(1)).min(1)
});

export const toggleCompleteSchema = z.object({
  completed: z.boolean()
});
