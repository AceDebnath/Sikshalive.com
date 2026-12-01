/**
 * @module src/app/(student)/courses/[slug]/page
 * @description Route 05 (/courses/[slug]) — Course Syllabus & Overview with Enroll/Continue CTA.
 */

import { notFound } from 'next/navigation';
import { Award, CheckCircle2, FileText, Users, Video } from 'lucide-react';
import { getSessionUser } from '@/lib/auth';
import { getCourseBySlug } from '@/services/course.service';
import { DeliveryModeBadge } from '@/components/shared/DeliveryModeBadge';
import { EnrollButton } from '@/components/student/EnrollButton';
import { formatInr, formatIstDateTime } from '@/lib/format';

export default async function CourseOverviewPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const session = await getSessionUser();
  let course;
  try {
    course = await getCourseBySlug(slug, session);
  } catch {
    notFound();
  }

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded bg-amber-100 px-2.5 py-0.5 text-xs font-bold uppercase text-amber-800">
            {course.batchTag}
          </span>
          <DeliveryModeBadge mode={course.deliveryMode} />
          <span className="rounded bg-emerald-100 px-2.5 py-0.5 text-xs font-bold text-emerald-800">
            {formatInr(course.priceInr)}
          </span>
        </div>

        <h1 className="mt-3 text-3xl font-extrabold text-indigo-950">{course.title}</h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600">{course.description}</p>

        <div className="mt-6 flex flex-wrap items-center gap-4 border-t border-slate-100 pt-6">
          <EnrollButton
            courseId={course.id}
            courseTitle={course.title}
            priceInr={course.priceInr}
            isLoggedIn={Boolean(session)}
            isEnrolled={course.isEnrolled}
            lastLessonId={course.lastLessonId}
          />
          <div className="flex flex-wrap gap-4 text-xs font-medium text-slate-600">
            <span className="flex items-center gap-1">
              <CheckCircle2 className="h-4 w-4 text-green-700" />
              Unlock Test at {course.requiredCompletionPct}% completion
            </span>
            <span className="flex items-center gap-1">
              <Award className="h-4 w-4 text-amber-600" />
              Passing Score: {course.passingScorePct}%
            </span>
          </div>
        </div>

        {course.teamsSchedule?.isActive && (
          <div className="mt-6 rounded-xl border border-indigo-200 bg-indigo-50 p-4 text-sm">
            <p className="font-semibold text-indigo-950">
              Live Microsoft Teams Schedule: {course.teamsSchedule.sessionTitle}
            </p>
            <p className="mt-1 text-xs text-indigo-700">
              Next Session: {formatIstDateTime(course.teamsSchedule.scheduledAt)} (Join link unlocks after enrollment)
            </p>
          </div>
        )}
      </div>

      <section className="mt-8">
        <h2 className="text-xl font-bold text-indigo-950">Structured Syllabus ({course.modules.length} Modules)</h2>
        <div className="mt-4 space-y-4">
          {course.modules.map((mod, idx) => (
            <div key={mod.id} className="rounded-xl border border-slate-200 bg-white p-5">
              <h3 className="font-bold text-indigo-950">
                {idx + 1}. {mod.title}
              </h3>
              {mod.description && <p className="mt-1 text-xs text-slate-600">{mod.description}</p>}
              <ul className="mt-3 divide-y divide-slate-100">
                {mod.lessons.map((lesson) => (
                  <li key={lesson.id} className="flex items-center justify-between py-2.5 text-sm text-slate-700">
                    <span className="flex items-center gap-2">
                      {lesson.type === 'VIDEO' && <Video className="h-4 w-4 text-teal-700" />}
                      {lesson.type === 'TEAMS_SESSION' && <Users className="h-4 w-4 text-indigo-600" />}
                      {lesson.type === 'STUDY_MATERIAL' && <FileText className="h-4 w-4 text-amber-600" />}
                      {lesson.title}
                    </span>
                    <span className="text-xs uppercase text-slate-400">{lesson.type.replace('_', ' ')}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
