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
    role: user.role,
    tokenVersion: user.tokenVersion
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
    role: user.role,
    tokenVersion: user.tokenVersion
  };
}

export async function updateAccountCredentials(
  userId: string,
  input: {
    currentPassword: string;
    newEmail?: string;
    newFullName?: string;
    newPassword?: string;
  }
): Promise<SessionUser> {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) throw new AppError('User account not found.', 404, 'NOT_FOUND');

  const valid = await verifyPassword(input.currentPassword, user.passwordHash);
  if (!valid) {
    throw new AppError('Current password is incorrect.', 401, 'INVALID_CREDENTIALS');
  }

  if (input.newEmail && input.newEmail !== user.email) {
    const emailTaken = await prisma.user.findUnique({ where: { email: input.newEmail } });
    if (emailTaken) {
      throw new AppError('Another account already uses this email.', 409, 'EMAIL_EXISTS');
    }
  }

  const nextPasswordHash = input.newPassword ? await hashPassword(input.newPassword) : undefined;
  const updated = await prisma.user.update({
    where: { id: userId },
    data: {
      email: input.newEmail ?? undefined,
      fullName: input.newFullName ?? undefined,
      passwordHash: nextPasswordHash,
      // Increment tokenVersion whenever email or password changes to invalidate all other active JWT sessions.
      tokenVersion: input.newPassword || (input.newEmail && input.newEmail !== user.email)
        ? { increment: 1 }
        : undefined
    }
  });

  return {
    userId: updated.id,
    email: updated.email,
    fullName: updated.fullName,
    role: updated.role,
    tokenVersion: updated.tokenVersion
  };
}
