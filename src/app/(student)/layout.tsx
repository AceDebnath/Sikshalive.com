/**
 * @module src/app/(student)/layout
 * @description Student Portal layout shell providing the unified role-aware navigation header.
 */

import { getSessionUser } from '@/lib/auth';
import { Navbar } from '@/components/shared/Navbar';

export default async function StudentLayout({ children }: { children: React.ReactNode }) {
  const session = await getSessionUser();
  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar user={session} />
      {children}
    </div>
  );
}
