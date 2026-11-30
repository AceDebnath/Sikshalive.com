/**
 * @module src/services/auth.service
 * @description User onboarding and credential verification business logic.
 * @security Always assigns role='STUDENT' on self-registration; never accepts role from client input.
 */

import { prisma } from '@/lib/prisma';
import { hashPassword, verifyPassword } from '@/lib/auth';
import { AppError } from '@/lib/api-response';
import type { SessionUser } from '@/types/domain';

export async function registerStudent(input: {
  fullName: string;
  email: string;
  password: string;
}): Promise<SessionUser> {
  const existing = await prisma.user.findUnique({ where: { email: input.email } });
  if (existing) {
    throw new AppError('An account with this email already exists.', 409, 'EMAIL_EXISTS');
  }

  const passwordHash = await hashPassword(input.password);
  const user = await prisma.user.create({
    data: {
      fullName: input.fullName,
      email: input.email,
      passwordHash,
      role: 'STUDENT'
    }
  });

  return {
    userId: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role
  };
}

export async function authenticateUser(input: {
  email: string;
  password: string;
}): Promise<SessionUser> {
  const user = await prisma.user.findUnique({ where: { email: input.email } });
  // Security rule: Always run bcrypt.compare even when user is missing to mitigate timing enumeration.
  const dummyHash = '$2a$12$C6UzMDM.H6dfI/f/IKxGhu5r5s2p5d3q9E0H8y5h6n9V7x1z2y3w4';
  const valid = await verifyPassword(input.password, user?.passwordHash ?? dummyHash);

  if (!user || !valid) {
    throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
  }

  return {
    userId: user.id,
    email: user.email,
    fullName: user.fullName,
    role: user.role
  };
}
