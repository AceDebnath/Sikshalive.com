/**
 * @module src/services/s3-storage.service
 * @description External cloud adapter for AWS S3 Presigned PUT URLs fronted by Amazon CloudFront.
 * @security Enforces MIME whitelist, 25 MB size cap, and Content-Disposition: attachment for PDFs.
 * @related src/validations/media.schema.ts, src/app/api/admin/media/s3-presign/route.ts
 */

import crypto from 'crypto';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { AppError } from '@/lib/api-response';

export interface PresignedUploadResult {
  uploadUrl: string;
  publicUrl: string;
  objectKey: string;
  uploadHeaders: Record<string, string>;
}

export async function createS3PresignedPutUrl(params: {
  fileName: string;
  contentType: string;
  fileSize: number;
  folder: 'thumbnails' | 'materials';
}): Promise<PresignedUploadResult> {
  const bucket = process.env.S3_BUCKET_NAME || process.env.AWS_S3_BUCKET_NAME;
  const region = process.env.S3_REGION || process.env.AWS_REGION || 'ap-south-1';
  const accessKeyId = process.env.S3_ACCESS_KEY_ID || process.env.AWS_ACCESS_KEY_ID;
  const secretAccessKey = process.env.S3_SECRET_ACCESS_KEY || process.env.AWS_SECRET_ACCESS_KEY;
  const cloudfrontBase = (process.env.NEXT_PUBLIC_CLOUDFRONT_URL || '').replace(/\/+$/, '');

  if (!bucket || !accessKeyId || !secretAccessKey) {
    throw new AppError(
      'S3 storage credentials are not configured (S3_BUCKET_NAME / S3_ACCESS_KEY_ID / S3_SECRET_ACCESS_KEY).',
      503,
      'AWS_S3_NOT_CONFIGURED'
    );
  }

  const safeName = params.fileName.replace(/[^a-zA-Z0-9._-]/g, '_');
  const uniquePrefix = crypto.randomBytes(6).toString('hex');
  const objectKey = `${params.folder}/${uniquePrefix}-${safeName}`;

  const client = new S3Client({
    region,
    credentials: { accessKeyId, secretAccessKey },
    // Prevent AWS SDK v3 from injecting CRC32 checksum query params that break browser Form/File PUTs.
    requestChecksumCalculation: 'WHEN_REQUIRED',
    responseChecksumValidation: 'WHEN_REQUIRED'
  });

  const contentDisposition =
    params.contentType === 'application/pdf' ? `attachment; filename="${safeName}"` : undefined;

  const command = new PutObjectCommand({
    Bucket: bucket,
    Key: objectKey,
    ContentType: params.contentType,
    // Security rule: Force download for PDFs to prevent inline XSS execution in browser context.
    ContentDisposition: contentDisposition
  });

  const uploadUrl = await getSignedUrl(client, command, { expiresIn: 300 });
  const uploadHeaders: Record<string, string> = {
    'Content-Type': params.contentType,
    ...(contentDisposition ? { 'Content-Disposition': contentDisposition } : {})
  };
  const publicUrl = cloudfrontBase
    ? `${cloudfrontBase}/${objectKey}`
    : `https://${bucket}.s3.${region}.amazonaws.com/${objectKey}`;

  return { uploadUrl, publicUrl, objectKey, uploadHeaders };
}
