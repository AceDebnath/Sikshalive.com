'use client';

/**
 * @module src/components/admin/studio/S3MaterialUploader
 * @description Encapsulates S3 presigned URL request, client-side MIME/size checks, direct PUT upload, and attached PDF list.
 */

import { useState } from 'react';
import { Upload, Trash2, Loader2 } from 'lucide-react';
import { formatFileSize } from '@/lib/format';
import { useToast } from '@/components/shared/ToastProvider';
import type { MaterialDto } from '@/types/domain';

const MAX_BYTES = 25 * 1024 * 1024;

export function S3MaterialUploader({
  materials,
  onChange
}: {
  materials: MaterialDto[];
  onChange: (next: MaterialDto[]) => void;
}) {
  const { showToast } = useToast();
  const [uploading, setUploading] = useState(false);

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.type !== 'application/pdf') {
      showToast('Only PDF study notes are allowed here.', 'error');
      return;
    }
    if (file.size > MAX_BYTES) {
      showToast('File exceeds the 25 MB limit.', 'error');
      return;
    }

    setUploading(true);
    try {
      const presignRes = await fetch('/api/admin/media/s3-presign', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileName: file.name,
          contentType: file.type,
          fileSize: file.size,
          folder: 'materials'
        })
      });
      const presignJson = await presignRes.json();
      if (!presignRes.ok || !presignJson.success) {
        showToast(presignJson.error?.message ?? 'S3 presign failed', 'error');
        return;
      }

      const putRes = await fetch(presignJson.data.uploadUrl, {
        method: 'PUT',
        headers: presignJson.data.uploadHeaders ?? { 'Content-Type': file.type },
        body: file
      });
      if (!putRes.ok) {
        showToast('Direct upload to S3 failed.', 'error');
        return;
      }

      onChange([
        ...materials,
        {
          id: `temp-${Date.now()}`,
          fileName: file.name,
          fileUrl: presignJson.data.publicUrl,
          fileSizeBytes: file.size,
          mimeType: file.type
        }
      ]);
      showToast(`Uploaded ${file.name} to S3!`, 'success');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-slate-700">Attached Study PDFs (Max 25 MB)</label>
      <label className="flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-3 text-xs font-medium text-slate-700 hover:bg-slate-100">
        {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4 text-indigo-600" />}
        {uploading ? 'Uploading PDF to S3...' : 'Upload PDF to Amazon S3'}
        <input type="file" accept="application/pdf" className="hidden" onChange={handleFileSelect} disabled={uploading} />
      </label>

      {materials.map((mat, idx) => (
        <div key={mat.id || idx} className="flex items-center justify-between rounded-md border border-slate-200 bg-white px-3 py-2 text-xs">
          <span className="truncate font-medium text-slate-700">
            {mat.fileName} ({formatFileSize(mat.fileSizeBytes)})
          </span>
          <button
            type="button"
            onClick={() => onChange(materials.filter((_, i) => i !== idx))}
            className="text-red-600 hover:text-red-800"
            aria-label="Remove PDF"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
