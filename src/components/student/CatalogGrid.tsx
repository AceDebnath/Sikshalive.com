'use client';

/**
 * @module src/components/student/CatalogGrid
 * @description Filterable grid of published courses by DeliveryMode (All / Teams Live / Recorded + Live).
 */

import { useState } from 'react';
import Link from 'next/link';
import { DeliveryModeBadge } from '@/components/shared/DeliveryModeBadge';
import { formatInr } from '@/lib/format';
import type { CourseDeliveryMode } from '@/types/domain';

interface CatalogCourse {
  id: string;
  slug: string;
  title: string;
  batchTag: string;
  description: string;
  priceInr: number;
  deliveryMode: CourseDeliveryMode;
  moduleCount: number;
  lessonCount: number;
  isEnrolled: boolean;
  progressPct: number;
}

export function CatalogGrid({ courses }: { courses: CatalogCourse[] }) {
  const [modeFilter, setModeFilter] = useState<'ALL' | CourseDeliveryMode>('ALL');
  const [query, setQuery] = useState('');

  const filtered = courses.filter((c) => {
    const matchesMode = modeFilter === 'ALL' || c.deliveryMode === modeFilter;
    const matchesQuery =
      !query.trim() ||
      c.title.toLowerCase().includes(query.toLowerCase()) ||
      c.batchTag.toLowerCase().includes(query.toLowerCase());
    return matchesMode && matchesQuery;
  });

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {[
            { key: 'ALL', label: 'All Batches' },
            { key: 'TEAMS_ONLY', label: 'Teams Live Only' },
            { key: 'RECORDED_AND_LIVE', label: 'Recorded + Live' }
          ].map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setModeFilter(tab.key as 'ALL' | CourseDeliveryMode)}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition ${
                modeFilter === tab.key
                  ? 'bg-[#1E1B4B] text-white'
                  : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search batches or tags..."
          className="w-full rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm sm:w-64 focus:border-indigo-600 focus:outline-none"
        />
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((course) => (
          <div key={course.id} className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded bg-amber-100 px-2 py-0.5 text-xs font-bold uppercase text-amber-800">
                {course.batchTag}
              </span>
              <DeliveryModeBadge mode={course.deliveryMode} />
            </div>
            <h2 className="mt-3 text-lg font-bold text-indigo-950">{course.title}</h2>
            <p className="mt-2 line-clamp-3 flex-1 text-sm text-slate-600">{course.description}</p>
            <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-4">
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="font-bold text-indigo-950">{formatInr(course.priceInr)}</span>
                <span>• {course.moduleCount} Modules • {course.lessonCount} Lessons</span>
              </div>
              <Link
                href={course.isEnrolled ? `/learn/${course.id}` : `/courses/${course.slug}`}
                className="rounded-md bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-800 hover:bg-indigo-100"
              >
                {course.isEnrolled ? `Continue (${course.progressPct}%)` : 'View Details'}
              </Link>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <p className="col-span-full py-12 text-center text-sm text-slate-500">
            No published batches match your filter.
          </p>
        )}
      </div>
    </div>
  );
}
