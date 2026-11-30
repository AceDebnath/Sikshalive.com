'use client';

/**
 * @module src/components/admin/studio/CourseSettingsTab
 * @description Panel A — Edit course metadata, delivery mode, thresholds, and Danger Zone delete confirmation.
 */

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Trash2 } from 'lucide-react';
import { useToast } from '@/components/shared/ToastProvider';
import type { CourseDeliveryMode, CourseStudioDto } from '@/types/domain';

export function CourseSettingsTab({
  course,
  onSaved
}: {
  course: CourseStudioDto;
  onSaved: (updated: Partial<CourseStudioDto>) => void;
}) {
  const router = useRouter();
  const { showToast } = useToast();
  const [title, setTitle] = useState(course.title);
  const [batchTag, setBatchTag] = useState(course.batchTag);
  const [priceInr, setPriceInr] = useState(course.priceInr);
  const [deliveryMode, setDeliveryMode] = useState<CourseDeliveryMode>(course.deliveryMode);
  const [description, setDescription] = useState(course.description);
  const [passingScorePct, setPassingScorePct] = useState(course.passingScorePct);
  const [requiredCompletionPct, setRequiredCompletionPct] = useState(course.requiredCompletionPct);
  const [saving, setSaving] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState('');

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/courses/${course.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, batchTag, priceInr, deliveryMode, description, passingScorePct, requiredCompletionPct })
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        showToast(json.error?.message ?? 'Update failed', 'error');
        return;
      }
      onSaved({ title, batchTag, priceInr, deliveryMode, description, passingScorePct, requiredCompletionPct });
      showToast('Course settings saved!', 'success');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (deleteConfirm !== course.title) {
      showToast('Type the exact course title to confirm deletion.', 'error');
      return;
    }
    const res = await fetch(`/api/admin/courses/${course.id}`, { method: 'DELETE' });
    const json = await res.json();
    if (!res.ok || !json.success) {
      showToast(json.error?.message ?? 'Delete failed', 'error');
      return;
    }
    showToast('Course deleted.', 'success');
    router.push('/admin');
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSave} className="space-y-4 rounded-xl border border-slate-200 bg-white p-6">
        <h2 className="text-base font-bold text-indigo-950">Course Metadata & Thresholds</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-semibold text-slate-700">Course Title</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} required className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">Batch Tag</label>
            <input value={batchTag} onChange={(e) => setBatchTag(e.target.value)} required className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700">Price (INR, 0 = Free)</label>
            <input type="number" min={0} max={500000} value={priceInr} onChange={(e) => setPriceInr(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">Delivery Mode</label>
            <select value={deliveryMode} onChange={(e) => setDeliveryMode(e.target.value as CourseDeliveryMode)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
              <option value="TEAMS_ONLY">TEAMS_ONLY</option>
              <option value="RECORDED_AND_LIVE">RECORDED_AND_LIVE</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">Passing Score %</label>
            <input type="number" min={10} max={100} value={passingScorePct} onChange={(e) => setPassingScorePct(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700">Exam Unlock %</label>
            <input type="number" min={0} max={100} value={requiredCompletionPct} onChange={(e) => setRequiredCompletionPct(Number(e.target.value))} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700">Description</label>
          <textarea rows={4} value={description} onChange={(e) => setDescription(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-[#1E1B4B] px-5 py-2 text-sm font-semibold text-white">
          {saving && <Loader2 className="h-4 w-4 animate-spin" />} Save Settings
        </button>
      </form>

      <div className="rounded-xl border border-red-200 bg-red-50/50 p-6">
        <h3 className="text-sm font-bold text-red-900">Danger Zone — Delete Course</h3>
        <p className="mt-1 text-xs text-red-700">Type <strong>{course.title}</strong> below to permanently cascade-delete this course.</p>
        <div className="mt-3 flex flex-wrap gap-3">
          <input value={deleteConfirm} onChange={(e) => setDeleteConfirm(e.target.value)} placeholder="Exact course title..." className="flex-1 rounded-lg border border-red-300 bg-white px-3 py-2 text-sm" />
          <button type="button" onClick={handleDelete} className="inline-flex items-center gap-1.5 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700">
            <Trash2 className="h-4 w-4" /> Delete Course
          </button>
        </div>
      </div>
    </div>
  );
}
