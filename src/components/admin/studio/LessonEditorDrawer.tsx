'use client';

/**
 * @module src/components/admin/studio/LessonEditorDrawer
 * @description Slide-over drawer for creating/editing a polymorphic LessonItem (VIDEO, TEAMS_SESSION, STUDY_MATERIAL).
 */

import { useState } from 'react';
import { X, Loader2 } from 'lucide-react';
import { YouTubeVideoInput } from '@/components/admin/studio/YouTubeVideoInput';
import { S3MaterialUploader } from '@/components/admin/studio/S3MaterialUploader';
import { useToast } from '@/components/shared/ToastProvider';
import { toLocalDateTimeInputValue } from '@/lib/format';
import type { LessonDetailDto, LessonItemType, MaterialDto } from '@/types/domain';

export function LessonEditorDrawer({
  moduleId,
  editingLesson,
  onClose,
  onSaved
}: {
  moduleId: string;
  editingLesson: LessonDetailDto | null;
  onClose: () => void;
  onSaved: () => void;
}) {
  const { showToast } = useToast();
  const [title, setTitle] = useState(editingLesson?.title ?? '');
  const [type, setType] = useState<LessonItemType>(editingLesson?.type ?? 'TEAMS_SESSION');
  const [contentMarkdown, setContentMarkdown] = useState(editingLesson?.contentMarkdown ?? '');
  const [youtubeVideoId, setYoutubeVideoId] = useState(editingLesson?.youtubeVideoId ?? '');
  const [teamsJoinUrl, setTeamsJoinUrl] = useState(editingLesson?.teamsJoinUrl ?? '');
  const [teamsSessionAt, setTeamsSessionAt] = useState(
    toLocalDateTimeInputValue(editingLesson?.teamsSessionAt)
  );
  const [materials, setMaterials] = useState<MaterialDto[]>(editingLesson?.materials ?? []);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const url = editingLesson
        ? `/api/admin/lessons/${editingLesson.id}`
        : `/api/admin/modules/${moduleId}/lessons`;
      const method = editingLesson ? 'PATCH' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          type,
          contentMarkdown: contentMarkdown || null,
          youtubeVideoId: type === 'VIDEO' ? youtubeVideoId || null : null,
          teamsJoinUrl: type === 'TEAMS_SESSION' ? teamsJoinUrl || null : null,
          teamsSessionAt: type === 'TEAMS_SESSION' && teamsSessionAt ? new Date(teamsSessionAt).toISOString() : null,
          materials: materials.map((m) => ({
            fileName: m.fileName,
            fileUrl: m.fileUrl,
            fileSizeBytes: m.fileSizeBytes,
            mimeType: m.mimeType
          }))
        })
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        showToast(json.error?.message ?? 'Could not save lesson item', 'error');
        return;
      }
      showToast(editingLesson ? 'Lesson updated!' : 'Lesson item added!', 'success');
      onSaved();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-slate-900/50">
      <div className="h-full w-full max-w-lg overflow-y-auto bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <h3 className="text-lg font-bold text-indigo-950">
            {editingLesson ? 'Edit Lesson Item' : 'Add Lesson Item'}
          </h3>
          <button type="button" onClick={onClose} className="text-slate-500 hover:text-slate-700">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700">Lesson Title</label>
            <input required value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700">Lesson Type</label>
            <select value={type} onChange={(e) => setType(e.target.value as LessonItemType)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
              <option value="TEAMS_SESSION">TEAMS_SESSION (Zero Video Required)</option>
              <option value="STUDY_MATERIAL">STUDY_MATERIAL (PDFs & Notes)</option>
              <option value="VIDEO">VIDEO (YouTube Unlisted)</option>
            </select>
          </div>

          {type === 'VIDEO' && (
            <YouTubeVideoInput youtubeVideoId={youtubeVideoId} onChange={setYoutubeVideoId} />
          )}

          {type === 'TEAMS_SESSION' && (
            <div className="space-y-3 rounded-lg border border-indigo-200 bg-indigo-50/50 p-3">
              <div>
                <label className="block text-xs font-semibold text-indigo-900">Session Teams URL Override (Optional)</label>
                <input type="url" value={teamsJoinUrl} onChange={(e) => setTeamsJoinUrl(e.target.value)} placeholder="https://teams.microsoft.com/..." className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-indigo-900">Session Date & Time</label>
                <input type="datetime-local" value={teamsSessionAt} onChange={(e) => setTeamsSessionAt(e.target.value)} className="mt-1 w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs" />
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-slate-700">Lesson Notes (Markdown)</label>
            <textarea rows={4} value={contentMarkdown} onChange={(e) => setContentMarkdown(e.target.value)} placeholder="### Session Objectives..." className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>

          <S3MaterialUploader materials={materials} onChange={setMaterials} />

          <div className="flex justify-end gap-2 border-t border-slate-200 pt-4">
            <button type="button" onClick={onClose} className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-[#1E1B4B] px-5 py-2 text-sm font-semibold text-white">
              {saving && <Loader2 className="h-4 w-4 animate-spin" />} Save Lesson
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
