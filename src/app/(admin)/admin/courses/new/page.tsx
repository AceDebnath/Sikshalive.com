'use client';

/**
 * @module src/app/(admin)/admin/courses/new/page
 * @description Route 12 (/admin/courses/new) — Course Creation Wizard atomically scaffolding N modules.
 */

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/components/shared/ToastProvider';
import type { CourseDeliveryMode } from '@/types/domain';

export default function NewCourseWizardPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [title, setTitle] = useState('');
  const [batchTag, setBatchTag] = useState('LAKSHYA 2026');
  const [deliveryMode, setDeliveryMode] = useState<CourseDeliveryMode>('TEAMS_ONLY');
  const [priceInr, setPriceInr] = useState(0);
  const [description, setDescription] = useState('');
  const [passingScorePct, setPassingScorePct] = useState(70);
  const [requiredCompletionPct, setRequiredCompletionPct] = useState(100);
  const [moduleCount, setModuleCount] = useState(3);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/admin/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          batchTag,
          deliveryMode,
          priceInr,
          description,
          passingScorePct,
          requiredCompletionPct,
          moduleCount
        })
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        showToast(json.error?.message ?? 'Could not create course', 'error');
        return;
      }
      showToast('Course & modules scaffolded!', 'success');
      router.push(`/admin/courses/${json.data.course.id}`);
    } finally {
      setSaving(false);
    }
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h1 className="text-2xl font-bold text-indigo-950">Create New Batch / Course</h1>
        <p className="mt-1 text-sm text-slate-600">
          Choose Teams Live Only (zero video uploads) or Recorded + Live, and auto-scaffold your initial modules.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-5">
          <div>
            <label className="block text-sm font-medium text-slate-700">Course / Batch Title</label>
            <input
              type="text"
              required
              minLength={3}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., NEET Biology Live Batch 2026"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-sm font-medium text-slate-700">Batch Tag</label>
              <input
                type="text"
                required
                value={batchTag}
                onChange={(e) => setBatchTag(e.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Price (INR, 0 = Free)</label>
              <input
                type="number"
                min={0}
                max={500000}
                value={priceInr}
                onChange={(e) => setPriceInr(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Delivery Mode</label>
              <select
                value={deliveryMode}
                onChange={(e) => setDeliveryMode(e.target.value as CourseDeliveryMode)}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="TEAMS_ONLY">Teams Live Only (Zero Video Uploads)</option>
                <option value="RECORDED_AND_LIVE">Recorded + Live (YouTube Unlisted + Teams)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700">Course Description</label>
            <textarea
              required
              minLength={10}
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe batch goals, live class timings, study materials, and certification..."
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-sm font-medium text-slate-700">Initial Modules (N)</label>
              <input
                type="number"
                min={1}
                max={20}
                value={moduleCount}
                onChange={(e) => setModuleCount(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Passing Score %</label>
              <input
                type="number"
                min={10}
                max={100}
                value={passingScorePct}
                onChange={(e) => setPassingScorePct(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700">Exam Unlock %</label>
              <input
                type="number"
                min={0}
                max={100}
                value={requiredCompletionPct}
                onChange={(e) => setRequiredCompletionPct(Number(e.target.value))}
                className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1E1B4B] px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-900 disabled:opacity-60"
          >
            {saving && <Loader2 className="h-4 w-4 animate-spin" />}
            Create Course & Generate Modules
          </button>
        </form>
      </div>
    </main>
  );
}
