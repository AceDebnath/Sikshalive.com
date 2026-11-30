/**
 * @module src/app/api/admin/media/s3-presign/route
 * @description Generates a hardened AWS S3 Presigned PUT URL for PDFs and WebP/PNG/JPEG thumbnails.
 */

import { requireAdmin } from '@/lib/auth';
import { s3PresignSchema } from '@/validations/media.schema';
import { createS3PresignedPutUrl } from '@/services/s3-storage.service';
import { ok, handleApiError } from '@/lib/api-response';

/** POST /api/admin/media/s3-presign | Admin Only | Body: { fileName, contentType, fileSize, folder } */
export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = s3PresignSchema.parse(await request.json());
    const result = await createS3PresignedPutUrl(body);
    return ok(result);
  } catch (err) {
    return handleApiError(err);
  }
}
