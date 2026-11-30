/**
 * @module src/lib/prisma
 * @description Global singleton PrismaClient for bounded connection pooling on Amazon RDS db.t4g.micro.
 * @related prisma/schema.prisma
 */

import { PrismaClient } from '@prisma/client';

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

// Business rationale: Reuse a single PrismaClient instance across hot reloads and serverless
// invocations so RDS db.t4g.micro (~85 max_connections) is never exhausted during traffic spikes.
export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error']
  });

if (process.env.NODE_ENV !== 'production') {
  globalForPrisma.prisma = prisma;
}
