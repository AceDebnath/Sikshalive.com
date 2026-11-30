/**
 * @module src/app/api/health/route
 * @description Production smoke-check endpoint verifying PostgreSQL connectivity and latency.
 */

import { prisma } from '@/lib/prisma';
import { ok, handleApiError } from '@/lib/api-response';

export const dynamic = 'force-dynamic';

/** GET /api/health | Public | Returns DB status and round-trip latency in ms. */
export async function GET() {
  try {
    const start = Date.now();
    await prisma.$queryRaw`SELECT 1`;
    return ok({ status: 'healthy', dbLatencyMs: Date.now() - start, timestamp: new Date().toISOString() });
  } catch (err) {
    return handleApiError(err);
  }
}
