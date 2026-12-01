/**
 * @module src/app/(admin)/layout
 * @description Admin Studio shell with strict server-side ADMIN role guard and sidebar links.
 */

import Link from 'next/link';
import { redirect } from 'next/navigation';
import { LayoutDashboard, PlusCircle, Users, KeyRound } from 'lucide-react';
import { getSessionUser } from '@/lib/auth';
import { Navbar } from '@/components/shared/Navbar';

export const dynamic = 'force-dynamic';

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await getSessionUser();
  if (!session || session.role !== 'ADMIN') {
    redirect('/dashboard');
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar user={session} />
      <div className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center gap-6 px-4 py-3 text-sm font-semibold sm:px-6">
          <Link href="/admin" className="flex items-center gap-1.5 text-indigo-950 hover:text-indigo-700">
            <LayoutDashboard className="h-4 w-4" /> Overview
          </Link>
          <Link href="/admin/courses/new" className="flex items-center gap-1.5 text-indigo-950 hover:text-indigo-700">
            <PlusCircle className="h-4 w-4 text-amber-600" /> New Batch / Course
          </Link>
          <Link href="/admin/students" className="flex items-center gap-1.5 text-indigo-950 hover:text-indigo-700">
            <Users className="h-4 w-4" /> Enrollments &amp; Certificates
          </Link>
          <Link href="/admin/account" className="flex items-center gap-1.5 text-indigo-950 hover:text-indigo-700">
            <KeyRound className="h-4 w-4 text-emerald-700" /> Account Security
          </Link>
        </div>
      </div>
      {children}
    </div>
  );
}
