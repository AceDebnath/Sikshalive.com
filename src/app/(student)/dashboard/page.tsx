/**
 * @module src/app/(student)/dashboard/page
 * @description Route 06 (/dashboard) — Student My Learning hub, pinned Upcoming Teams Live Classes,
 * recent quiz scores, and earned certificates.
 */

import Link from 'next/link';
import { redirect } from 'next/navigation';
import { Award, ArrowRight, BookOpen, Calendar } from 'lucide-react';
import { getSessionUser } from '@/lib/auth';
import { getStudentDashboardData } from '@/services/learning.service';
import { DeliveryModeBadge } from '@/components/shared/DeliveryModeBadge';
import { LiveStatusBadge } from '@/components/shared/LiveStatusBadge';
import { JoinTeamsButton } from '@/components/student/JoinTeamsButton';
import { formatIstDateTime } from '@/lib/format';

export default async function StudentDashboardPage() {
  const session = await getSessionUser();
  if (!session) redirect('/login');

  const { enrollments, upcomingTeamsSessions, recentAttempts, certificates } =
    await getStudentDashboardData(session.userId);

  return (
    <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-indigo-950">Welcome back, {session.fullName}</h1>
          <p className="text-sm text-slate-600">Resume your batches, join live classes, or print earned certificates.</p>
        </div>
        <Link href="/courses" className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-indigo-950 hover:bg-slate-100">
          Browse More Batches
        </Link>
      </div>

      {upcomingTeamsSessions.length > 0 && (
        <section className="mt-6 rounded-2xl border border-indigo-200 bg-[#1E1B4B] p-6 text-white">
          <h2 className="text-sm font-bold uppercase tracking-wider text-amber-400">
            Upcoming Microsoft Teams Live Classes
          </h2>
          <div className="mt-4 space-y-3">
            {upcomingTeamsSessions.map((live) => (
              <div
                key={live.courseId}
                className="flex flex-col justify-between gap-4 rounded-xl bg-indigo-900/60 p-4 sm:flex-row sm:items-center"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <LiveStatusBadge scheduledAt={live.scheduledAt} />
                    <span className="text-xs font-semibold text-amber-300">{live.batchTag}</span>
                  </div>
                  <p className="mt-1 font-bold text-white">{live.sessionTitle}</p>
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs text-indigo-200">
                    <Calendar className="h-3.5 w-3.5" />
                    {formatIstDateTime(live.scheduledAt)} • {live.courseTitle}
                  </p>
                </div>
                <JoinTeamsButton courseId={live.courseId} />
              </div>
            ))}
          </div>
        </section>
      )}

      <section className="mt-8">
        <h2 className="text-lg font-bold text-indigo-950">My Enrolled Courses ({enrollments.length})</h2>
        <div className="mt-4 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {enrollments.map((enr) => {
            const resumeUrl = enr.lastLessonId
              ? `/learn/${enr.courseId}?lesson=${enr.lastLessonId}`
              : `/learn/${enr.courseId}`;
            return (
              <div key={enr.id} className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-bold text-amber-800">
                    {enr.course.batchTag}
                  </span>
                  <DeliveryModeBadge mode={enr.course.deliveryMode} />
                </div>
                <h3 className="mt-3 font-bold text-indigo-950">{enr.course.title}</h3>
                <div className="mt-4">
                  <div className="flex justify-between text-xs font-medium text-slate-600">
                    <span>Progress</span>
                    <span>{enr.progressPct}%</span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-200">
                    <div className="h-full rounded-full bg-green-700" style={{ width: `${enr.progressPct}%` }} />
                  </div>
                </div>
                <Link
                  href={resumeUrl}
                  className="mt-5 inline-flex items-center justify-center gap-2 rounded-lg bg-[#1E1B4B] px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-900"
                >
                  Continue Learning <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            );
          })}
          {enrollments.length === 0 && (
            <div className="col-span-full rounded-xl border border-dashed border-slate-300 bg-white p-8 text-center">
              <BookOpen className="mx-auto h-8 w-8 text-slate-400" />
              <p className="mt-2 text-sm text-slate-600">You have not enrolled in any batch yet.</p>
              <Link href="/courses" className="mt-3 inline-block text-sm font-semibold text-indigo-700 hover:underline">
                Explore Available Batches →
              </Link>
            </div>
          )}
        </div>
      </section>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-base font-bold text-indigo-950">Earned Certificates ({certificates.length})</h2>
          <div className="mt-3 space-y-3">
            {certificates.map((cert) => (
              <div key={cert.id} className="flex items-center justify-between rounded-lg border border-green-100 bg-green-50 p-3">
                <div>
                  <p className="text-sm font-bold text-green-950">{cert.course.title}</p>
                  <p className="font-mono text-xs text-green-800">{cert.certificateCode} • Score: {cert.scorePct}%</p>
                </div>
                <Link
                  href={`/certificates/${cert.certificateCode}`}
                  className="inline-flex items-center gap-1 rounded-md bg-green-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-green-800"
                >
                  <Award className="h-3.5 w-3.5" /> View
                </Link>
              </div>
            ))}
            {certificates.length === 0 && <p className="text-sm text-slate-500">Complete a course and pass the Final Test to earn your first certificate.</p>}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-5">
          <h2 className="text-base font-bold text-indigo-950">Recent Final Test Attempts</h2>
          <div className="mt-3 space-y-2">
            {recentAttempts.map((att) => (
              <div key={att.id} className="flex items-center justify-between rounded-lg border border-slate-100 p-3 text-sm">
                <span className="font-medium text-slate-800">{att.quiz.course.title}</span>
                <span className={`font-bold ${att.passed ? 'text-green-700' : 'text-red-600'}`}>
                  {att.scorePct ?? 0}% ({att.passed ? 'Passed' : 'Retry'})
                </span>
              </div>
            ))}
            {recentAttempts.length === 0 && <p className="text-sm text-slate-500">No assessment attempts recorded yet.</p>}
          </div>
        </section>
      </div>
    </main>
  );
}
