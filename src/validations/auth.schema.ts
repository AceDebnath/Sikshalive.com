/**
 * @module src/validations/auth.schema
 * @description Zod validation contracts for registration and sign-in endpoints.
 */

import { z } from 'zod';

const strongPassword = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .max(128)
  .refine(
    (val) => /[A-Za-z]/.test(val) && /\d/.test(val),
    'Password must contain at least one letter and one number'
  );

export const registerSchema = z.object({
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(100),
  email: z.string().trim().max(254).email('Please enter a valid email address').toLowerCase(),
  password: strongPassword
});

export const loginSchema = z.object({
  email: z.string().trim().max(254).email('Please enter a valid email address').toLowerCase(),
  password: z.string().min(1, 'Password is required').max(128)
});

export const updateAccountSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required').max(128),
    newEmail: z.string().trim().max(254).email('Please enter a valid email address').toLowerCase().optional(),
    newFullName: z.string().trim().min(2).max(100).optional(),
    newPassword: strongPassword.optional()
  })
  .refine(
    (data) => Boolean(data.newEmail || data.newFullName || data.newPassword),
    'Provide a new email, name, or password to update.'
  );
