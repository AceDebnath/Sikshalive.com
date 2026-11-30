'use client';

/**
 * @module src/components/admin/StudentsLedgerTable
 * @description Administrative audit table for enrollments, quiz scores, and certificate revoke/re-issue.
 */

import { useState } from 'react';
import { Award, Ban, RefreshCw } from 'lucide-react';
import { DeliveryModeBadge } from '@/components/shared/DeliveryModeBadge';
import { useToast } from '@/components/shared/ToastProvider';
import type { CourseDeliveryMode } from '@/types/domain';

interface LedgerRow {
  enrollmentId: string;
  userId: string;
  studentName: string;
  studentEmail: string;
  courseId: string;
  courseTitle: string;
  batchTag: string;
  deliveryMode: CourseDeliveryMode;
  progressPct: number;
  attemptCount: number;
  bestScorePct: number | null;
  certificate: { id: string; certificateCode: string; scorePct: number; issuedAt: string } | null;
}

export function StudentsLedgerTable({ initialRows }: { initialRows: LedgerRow[] }) {
  const { showToast } = useToast();
  const [rows, setRows] = useState(initialRows);
  const [busyId, setBusyId] = useState<string | null>(null);

  async function handleRevoke(row: LedgerRow) {
    if (!row.certificate) return;
    setBusyId(row.enrollmentId);
    try {
      const res = await fetch('/api/admin/students', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ certificateId: row.certificate.id })
      });
      const json = (await res.json().catch(() => null)) as { success?: boolean; error?: { message?: string } } | null;
      if (res.ok && json?.success) {
        setRows((prev) => prev.map((r) => (r.enrollmentId === row.enrollmentId ? { ...r, certificate: null } : r)));
        showToast('Certificate revoked', 'success');
      } else {
        showToast(json?.error?.message ?? 'Could not revoke certificate', 'error');
      }
    } finally {
      setBusyId(null);
    }
  }

  async function handleReissue(row: LedgerRow) {
    setBusyId(row.enrollmentId);
    try {
      const res = await fetch('/api/admin/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: row.userId,
          courseId: row.courseId,
          scorePct: row.bestScorePct ?? 100
        })
      });
      const json = (await res.json().catch(() => null)) as {
        success?: boolean;
        data?: { certificate: LedgerRow['certificate'] };
        error?: { message?: string };
      } | null;
      if (res.ok && json?.success && json.data) {
        setRows((prev) =>
          prev.map((r) => (r.enrollmentId === row.enrollmentId ? { ...r, certificate: json.data!.certificate } : r))
        );
        showToast('Certificate issued / re-issued', 'success');
      } else {
        showToast(json?.error?.message ?? 'Could not issue certificate', 'error');
      }
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
      <table className="w-full text-left text-sm">
        <thead className="bg-slate-50 text-xs uppercase text-slate-500">
          <tr>
            <th className="px-4 py-3">Student</th>
            <th className="px-4 py-3">Course / Batch</th>
            <th className="px-4 py-3">Progress</th>
            <th className="px-4 py-3">Quiz Attempts / Best</th>
            <th className="px-4 py-3">Certificate</th>
            <th className="px-4 py-3 text-right">Controls</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {rows.map((row) => (
            <tr key={row.enrollmentId}>
              <td className="px-4 py-3">
                <p className="font-semibold text-indigo-950">{row.studentName}</p>
                <p className="text-xs text-slate-500">{row.studentEmail}</p>
              </td>
              <td className="px-4 py-3">
                <p className="font-medium text-slate-800">{row.courseTitle}</p>
                <div className="mt-1 flex items-center gap-2">
                  <span className="text-xs text-amber-700">{row.batchTag}</span>
                  <DeliveryModeBadge mode={row.deliveryMode} />
                </div>
              </td>
              <td className="px-4 py-3 font-semibold text-slate-700">{row.progressPct}%</td>
              <td className="px-4 py-3 text-slate-600">
                {row.attemptCount} attempts • {row.bestScorePct !== null ? `${row.bestScorePct}%` : '—'}
              </td>
              <td className="px-4 py-3">
                {row.certificate ? (
                  <span className="inline-flex items-center gap-1 rounded bg-green-100 px-2 py-0.5 font-mono text-xs font-semibold text-green-800">
                    <Award className="h-3.5 w-3.5" /> {row.certificate.certificateCode}
                  </span>
                ) : (
                  <span className="text-xs text-slate-400">Not issued</span>
                )}
              </td>
              <td className="px-4 py-3 text-right">
                {row.certificate ? (
                  <button
                    type="button"
                    disabled={busyId === row.enrollmentId}
                    onClick={() => handleRevoke(row)}
                    className="inline-flex items-center gap-1 rounded-md border border-red-200 px-2.5 py-1 text-xs font-semibold text-red-700 hover:bg-red-50"
                  >
                    <Ban className="h-3.5 w-3.5" /> Revoke
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={busyId === row.enrollmentId}
                    onClick={() => handleReissue(row)}
                    className="inline-flex items-center gap-1 rounded-md border border-indigo-200 px-2.5 py-1 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
                  >
                    <RefreshCw className="h-3.5 w-3.5" /> Issue / Re-issue
                  </button>
                )}
              </td>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={6} className="px-4 py-10 text-center text-sm text-slate-500">
                No student enrollments recorded yet.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
