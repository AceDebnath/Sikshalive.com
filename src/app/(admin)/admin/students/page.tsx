/**
 * @module src/app/(admin)/admin/students/page
 * @description Route 14 (/admin/students) — Enrollments & Certificates Ledger page.
 */

import { getAdminStudentsLedger } from '@/services/certificate.service';
import { StudentsLedgerTable } from '@/components/admin/StudentsLedgerTable';

export const dynamic = 'force-dynamic';

export default async function AdminStudentsPage() {
  const records = await getAdminStudentsLedger();

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-indigo-950">Enrollments & Certificates Ledger</h1>
        <p className="text-sm text-slate-600">Audit student completion rates, quiz scores, and manage issued credentials.</p>
      </div>
      <StudentsLedgerTable initialRows={records} />
    </main>
  );
}
