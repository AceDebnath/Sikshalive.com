/**
 * @module scripts/update-admin
 * @description Safe interactive CLI to rotate the production Admin email & password in PostgreSQL.
 * Usage: npm run admin:update
 */

import readline from 'readline';
import bcrypt from 'bcryptjs';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

function prompt(rl: readline.Interface, question: string): Promise<string> {
  return new Promise((resolve) => rl.question(question, (ans) => resolve(ans.trim())));
}

async function main() {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  try {
    const existingAdmin = await prisma.user.findFirst({ where: { role: 'ADMIN' } });
    console.log(
      existingAdmin
        ? `Current Admin in DB: ${existingAdmin.email} (${existingAdmin.fullName})`
        : 'No Admin account found yet — a new ADMIN account will be created.'
    );

    const emailInput = await prompt(rl, 'Enter new Admin email: ');
    const email = emailInput.toLowerCase();
    if (!email || !email.includes('@')) {
      throw new Error('Please enter a valid email address.');
    }

    const fullNameInput = await prompt(
      rl,
      `Enter Admin display name (leave blank to keep "${existingAdmin?.fullName ?? 'SikshaLive Admin'}"): `
    );
    const fullName = fullNameInput || existingAdmin?.fullName || 'SikshaLive Admin';

    const password = await prompt(rl, 'Enter new Admin password (min 8 chars, include letters + numbers): ');
    if (password.length < 8 || !/[A-Za-z]/.test(password) || !/\d/.test(password)) {
      throw new Error('Password must be at least 8 characters and include letters and numbers.');
    }

    const passwordHash = await bcrypt.hash(password, 12);

    if (existingAdmin) {
      await prisma.user.update({
        where: { id: existingAdmin.id },
        data: {
          email,
          fullName,
          passwordHash,
          tokenVersion: { increment: 1 }
        }
      });
      console.log(`Updated Admin credentials for ${email} and invalidated all prior sessions.`);
    } else {
      await prisma.user.create({
        data: {
          email,
          fullName,
          passwordHash,
          role: 'ADMIN'
        }
      });
      console.log(`Created new Admin account: ${email}`);
    }
  } finally {
    rl.close();
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error('Failed to update admin:', err instanceof Error ? err.message : err);
  process.exit(1);
});
