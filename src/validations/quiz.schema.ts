/**
 * @module src/validations/quiz.schema
 * @description Zod schemas for Quiz authoring, question CRUD, and student exam submissions.
 */

import { z } from 'zod';

export const quizSettingsSchema = z.object({
  title: z.string().trim().min(3).max(160).optional(),
  timeLimitMinutes: z.coerce.number().int().min(1).max(180).optional(),
  isEnabled: z.boolean().optional()
});

export const createQuestionSchema = z.object({
  prompt: z.string().trim().min(5, 'Question prompt is required').max(2000),
  options: z.tuple([
    z.string().trim().min(1, 'Option A is required'),
    z.string().trim().min(1, 'Option B is required'),
    z.string().trim().min(1, 'Option C is required'),
    z.string().trim().min(1, 'Option D is required')
  ]),
  correctIndex: z.coerce.number().int().min(0).max(3),
  points: z.coerce.number().int().min(1).max(100).default(10)
});

export const updateQuestionSchema = createQuestionSchema.partial().extend({
  questionId: z.string().min(1)
});

export const deleteQuestionSchema = z.object({
  questionId: z.string().min(1)
});

export const submitQuizSchema = z.object({
  attemptId: z.string().min(1),
  answers: z.record(z.string(), z.number().int().min(0).max(3))
});
