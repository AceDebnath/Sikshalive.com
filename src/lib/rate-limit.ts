/**
 * @module src/lib/rate-limit
 * @description In-memory sliding-window rate limiter to mitigate credential stuffing and certificate scraping.
 * @security Caps /api/auth/login to 10 req/min/IP and /api/certificates/verify to 30 req/min/IP.
 */

import { AppError } from '@/lib/api-response';

const buckets = new Map<string, number[]>();

export function assertRateLimit(key: string, maxRequests: number, windowMs = 60_000): void {
  const now = Date.now();
  const windowStart = now - windowMs;

  if (buckets.size > 1000) {
    for (const [bucketKey, times] of buckets.entries()) {
      const fresh = times.filter((ts) => ts > windowStart);
      if (fresh.length === 0) buckets.delete(bucketKey);
      else buckets.set(bucketKey, fresh);
    }
  }

  const timestamps = (buckets.get(key) ?? []).filter((ts) => ts > windowStart);

  if (timestamps.length >= maxRequests) {
    throw new AppError('Too many requests. Please wait a minute and try again.', 429, 'RATE_LIMITED');
  }

  timestamps.push(now);
  buckets.set(key, timestamps);
}

export function getClientIp(request: Request): string {
  const cfViewer = request.headers.get('cloudfront-viewer-address');
  if (cfViewer) {
    // CloudFront sets viewer address as "ip:port" (IPv4) or "[ipv6]:port"
    return cfViewer.replace(/^\[([^\]]+)\]:\d+$/, '$1').replace(/:\d+$/, '').trim();
  }
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return request.headers.get('x-real-ip') ?? 'unknown';
}
