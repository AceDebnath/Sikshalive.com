/**
 * @module src/app/(student)/courses/page
 * @description Route 04 (/courses) — Filterable Course & Batch Catalog.
 */

import { getSessionUser } from '@/lib/auth';
import { listPublishedCourses } from '@/services/course.service';
import { CatalogGrid } from '@/components/student/CatalogGrid';

export const dynamic = 'force-dynamic';

export default async function CoursesCatalogPage() {
  const session = await getSessionUser();
  const courses = await listPublishedCourses({}, session);

  return (
    <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-indigo-950">Course & Batch Catalog</h1>
        <p className="mt-1 text-sm text-slate-600">
          Choose between zero-video Microsoft Teams Live batches and hybrid Recorded + Live bootcamps.
        </p>
      </div>
      <CatalogGrid courses={courses} />
    </main>
  );
}
