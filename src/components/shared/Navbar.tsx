'use client';

/**
 * @module src/components/shared/Navbar
 * @description Primary role-aware navigation bar across Public, Student, and Admin portals.
 */

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { GraduationCap, LogOut, LayoutDashboard, ShieldCheck, BookOpen } from 'lucide-react';
import type { SessionUser } from '@/types/domain';

export function Navbar({ user }: { user: SessionUser | null }) {
  const router = useRouter();

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/');
    router.refresh();
  }

  return (
    <header className="no-print sticky top-0 z-40 border-b border-slate-200 bg-[#1E1B4B] text-white">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 font-bold tracking-tight">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500 text-indigo-950">
            <GraduationCap className="h-5 w-5" />
          </span>
          <span className="text-lg">
            Siksha<span className="text-amber-400">Live</span>
          </span>
        </Link>

        <nav className="flex items-center gap-4 text-sm font-medium">
          <Link href="/courses" className="flex items-center gap-1.5 text-slate-200 hover:text-white">
            <BookOpen className="h-4 w-4" />
            <span>Batches</span>
          </Link>

          {user ? (
            <>
              <Link href="/dashboard" className="flex items-center gap-1.5 text-slate-200 hover:text-white">
                <LayoutDashboard className="h-4 w-4" />
                <span>My Learning</span>
              </Link>
              {user.role === 'ADMIN' && (
                <Link
                  href="/admin"
                  className="flex items-center gap-1.5 rounded-md bg-amber-600 px-3 py-1.5 text-white hover:bg-amber-500"
                >
                  <ShieldCheck className="h-4 w-4" />
                  <span>Admin Studio</span>
                </Link>
              )}
              <button
                type="button"
                onClick={handleLogout}
                className="flex items-center gap-1.5 rounded-md border border-indigo-700 px-3 py-1.5 text-slate-200 hover:bg-indigo-900"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Sign Out</span>
              </button>
            </>
          ) : (
            <div className="flex items-center gap-2">
              <Link href="/login" className="rounded-md px-3 py-1.5 text-slate-200 hover:text-white">
                Sign In
              </Link>
              <Link
                href="/register"
                className="rounded-md bg-amber-600 px-3.5 py-1.5 font-semibold text-white hover:bg-amber-500"
              >
                Join Batch
              </Link>
            </div>
          )}
        </nav>
      </div>
    </header>
  );
}
