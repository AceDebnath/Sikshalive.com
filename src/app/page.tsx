/**
 * @module src/app/page
 * @description Route 01 (/) — Public landing page highlighting live batches, hybrid engine, and featured catalog.
 */

import Link from 'next/link';
import { ArrowRight, Award, Users, Video, FileText } from 'lucide-react';
import { getSessionUser } from '@/lib/auth';
import { listPublishedCourses } from '@/services/course.service';
import { Navbar } from '@/components/shared/Navbar';
import { DeliveryModeBadge } from '@/components/shared/DeliveryModeBadge';
import { formatInr } from '@/lib/format';

export const dynamic = 'force-dynamic';

export default async function LandingPage() {
  const session = await getSessionUser();
  const featured = (await listPublishedCourses({}, session)).slice(0, 6);

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar user={session} />

      <section className="bg-[#1E1B4B] py-16 text-white">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <div className="max-w-3xl">
            <span className="inline-flex items-center rounded-full bg-amber-500/20 px-3 py-1 text-xs font-semibold text-amber-300 ring-1 ring-amber-400/30">
              HYBRID EDTECH ENGINE • TEAMS LIVE + RECORDED LECTURES
            </span>
            <h1 className="mt-4 text-4xl font-extrabold tracking-tight sm:text-5xl">
              Live Interactive Batches Meet Structured Certification.
            </h1>
            <p className="mt-4 text-lg text-indigo-200">
              Attend daily Microsoft Teams live classes, download lightweight PDF notes built for mobile data,
              watch YouTube Unlisted recorded lectures, enroll via Razorpay, and earn verifiable SikshaLive certificates.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/courses"
                className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-5 py-3 font-semibold text-white hover:bg-amber-500"
              >
                Explore Live Batches <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href={session ? '/dashboard' : '/register'}
                className="inline-flex items-center gap-2 rounded-lg border border-indigo-400/40 bg-indigo-900/50 px-5 py-3 font-semibold text-white hover:bg-indigo-900"
              >
                {session ? 'Go to My Learning' : 'Create Free Student Account'}
              </Link>
            </div>
          </div>

          <div className="mt-12 grid gap-4 sm:grid-cols-4">
            {[
              { icon: Users, title: 'Teams Live Classrooms', desc: 'Zero-video batches with instant Teams join links & check-ins.' },
              { icon: Video, title: 'YouTube Unlisted Lectures', desc: 'Free, reliable adaptive HD lectures embedded right inside your classroom.' },
              { icon: FileText, title: 'Low-Data PDF Notes', desc: 'Crisp downloadable notes displaying exact MB sizes upfront.' },
              { icon: Award, title: 'Verifiable Credentials', desc: 'Timed anti-cheat exams unlocking public /verify/[certId] badges.' }
            ].map((item) => (
              <div key={item.title} className="rounded-xl border border-indigo-800 bg-indigo-900/40 p-4">
                <item.icon className="h-5 w-5 text-amber-400" />
                <h3 className="mt-2 font-semibold text-white">{item.title}</h3>
                <p className="mt-1 text-xs text-indigo-200">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-indigo-950">Featured Batches & Courses</h2>
            <p className="text-sm text-slate-600">Enroll in a live cohort or hybrid bootcamp today.</p>
          </div>
          <Link href="/courses" className="text-sm font-semibold text-indigo-700 hover:underline">
            View Full Catalog →
          </Link>
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {featured.map((course) => (
            <div key={course.id} className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-bold uppercase text-amber-800">
                  {course.batchTag}
                </span>
                <DeliveryModeBadge mode={course.deliveryMode} />
              </div>
              <h3 className="mt-3 text-lg font-bold text-indigo-950">{course.title}</h3>
              <p className="mt-2 line-clamp-3 flex-1 text-sm text-slate-600">{course.description}</p>
              <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
                <span>
                  <strong className="text-indigo-950">{formatInr(course.priceInr)}</strong> • {course.moduleCount} Modules • {course.lessonCount} Items
                </span>
                <Link
                  href={`/courses/${course.slug}`}
                  className="font-semibold text-indigo-700 hover:text-indigo-900"
                >
                  {course.isEnrolled ? 'Continue →' : 'View Syllabus →'}
                </Link>
              </div>
            </div>
          ))}
        </div>
      </main>
    </div>
  );
}
