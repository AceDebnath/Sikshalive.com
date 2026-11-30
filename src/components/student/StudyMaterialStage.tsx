'use client';

/**
 * @module src/components/student/StudyMaterialStage
 * @description Low-bandwidth PDF & Study Notes download panel displaying exact file sizes upfront.
 */

import { FileDown, FileText } from 'lucide-react';
import { formatFileSize } from '@/lib/format';
import { useToast } from '@/components/shared/ToastProvider';
import type { MaterialDto } from '@/types/domain';

export function StudyMaterialStage({
  lessonId,
  materials
}: {
  lessonId: string;
  materials: MaterialDto[];
}) {
  const { showToast } = useToast();

  if (materials.length === 0) return null;

  async function handleDownload(file: MaterialDto) {
    const res = await fetch(`/api/lessons/${lessonId}/materials/${file.id}`);
    const json = await res.json();
    if (!res.ok || !json.success) {
      showToast(json.error?.message ?? 'Download failed', 'error');
      return;
    }
    const targetUrl = String(json.data.material.fileUrl ?? '');
    if (!targetUrl.startsWith('https://') && !targetUrl.startsWith('http://localhost')) {
      showToast('Blocked unsafe download URL.', 'error');
      return;
    }
    window.open(targetUrl, '_blank', 'noopener,noreferrer');
  }

  return (
    <div className="mt-6 rounded-xl border border-slate-200 bg-white p-5">
      <h3 className="flex items-center gap-2 text-sm font-bold text-indigo-950">
        <FileText className="h-4 w-4 text-amber-600" />
        Downloadable Study Notes & PDFs ({materials.length})
      </h3>
      <ul className="mt-3 space-y-2">
        {materials.map((file) => (
          <li
            key={file.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50 px-3.5 py-2.5"
          >
            <div>
              <p className="text-sm font-semibold text-slate-800">{file.fileName}</p>
              <p className="text-xs text-slate-500">
                {file.mimeType} • {formatFileSize(file.fileSizeBytes)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleDownload(file)}
              className="inline-flex items-center gap-1.5 rounded-md bg-[#1E1B4B] px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-900"
            >
              <FileDown className="h-3.5 w-3.5" />
              Download ({formatFileSize(file.fileSizeBytes)})
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
