/**
 * @module src/app/(admin)/admin/page
 * @description Route 11 (/admin) — Operational telemetry KPIs and course management table.
 */

import Link from 'next/link';
import { Plus, Settings, Eye } from 'lucide-react';
import { getAdminOverviewStats } from '@/services/course.service';
import { DeliveryModeBadge } from '@/components/shared/DeliveryModeBadge';
import { formatInr } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function AdminOverviewPage() {
  const { metrics, courses } = await getAdminOverviewStats();

  const kpis = [
    { label: 'Total Courses', value: metrics.totalCourses, sub: `${metrics.publishedCourses} Published • ${metrics.draftCourses} Draft` },
    { label: 'Delivery Split', value: `${metrics.teamsOnlyCount} / ${metrics.hybridCount}`, sub: 'Teams Live / Recorded + Live' },
    { label: 'Total Enrollments', value: metrics.totalEnrollments, sub: `${metrics.totalStudents} Unique Students` },
    { label: 'Issued Certificates', value: metrics.totalCertificates, sub: 'Verified Credentials' }
  ];

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-indigo-950">Admin Studio Overview</h1>
          <p className="text-sm text-slate-600">Manage live batches, syllabi, YouTube Unlisted lectures, Razorpay pricing, and assessments.</p>
        </div>
        <Link
          href="/admin/courses/new"
          className="inline-flex items-center gap-2 rounded-lg bg-[#1E1B4B] px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-900"
        >
          <Plus className="h-4 w-4" /> Create Course / Batch
        </Link>
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {kpis.map((kpi) => (
          <div key={kpi.label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase text-slate-500">{kpi.label}</p>
            <p className="mt-2 text-3xl font-extrabold text-indigo-950">{kpi.value}</p>
            <p className="mt-1 text-xs text-slate-500">{kpi.sub}</p>
          </div>
        ))}
      </div>

      <section className="mt-8 overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="text-base font-bold text-indigo-950">All Courses & Batches</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-3">Course / Batch</th>
                <th className="px-5 py-3">Price</th>
                <th className="px-5 py-3">Mode</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3">Modules</th>
                <th className="px-5 py-3">Enrollments</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {courses.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="px-5 py-3.5">
                    <p className="font-semibold text-indigo-950">{c.title}</p>
                    <p className="text-xs text-amber-700 font-medium">{c.batchTag}</p>
                  </td>
                  <td className="px-5 py-3.5 font-semibold text-slate-700">{formatInr(c.priceInr)}</td>
                  <td className="px-5 py-3.5"><DeliveryModeBadge mode={c.deliveryMode} /></td>
                  <td className="px-5 py-3.5">
                    <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${c.isPublished ? 'bg-green-100 text-green-800' : 'bg-slate-200 text-slate-700'}`}>
                      {c.isPublished ? 'Published' : 'Draft'}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-slate-600">{c._count.modules}</td>
                  <td className="px-5 py-3.5 text-slate-600">{c._count.enrollments}</td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="inline-flex gap-2">
                      <Link
                        href={`/learn/${c.id}`}
                        className="inline-flex items-center gap-1 rounded-md border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-100"
                      >
                        <Eye className="h-3.5 w-3.5" /> Preview
                      </Link>
                      <Link
                        href={`/admin/courses/${c.id}`}
                        className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-800 hover:bg-indigo-100"
                      >
                        <Settings className="h-3.5 w-3.5" /> Open Studio
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
