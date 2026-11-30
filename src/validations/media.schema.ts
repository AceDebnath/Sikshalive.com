/**
 * @module src/validations/media.schema
 * @description Zod schemas for AWS S3 presigned uploads.
 * @security Strictly whitelists MIME types and enforces a 25 MB cap on S3 uploads.
 */

import { z } from 'zod';

export const ALLOWED_S3_MIME_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
  'image/webp'
] as const;

export const MAX_S3_FILE_BYTES = 25 * 1024 * 1024; // 25 MB

export const s3PresignSchema = z.object({
  fileName: z.string().trim().min(1).max(200),
  contentType: z.enum(ALLOWED_S3_MIME_TYPES),
  fileSize: z.coerce.number().int().min(1).max(MAX_S3_FILE_BYTES, 'File exceeds 25 MB limit'),
  folder: z.enum(['thumbnails', 'materials'])
});
