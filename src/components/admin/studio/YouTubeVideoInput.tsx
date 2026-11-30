'use client';

/**
 * @module src/components/admin/studio/YouTubeVideoInput
 * @description Admin input for binding a YouTube Unlisted URL or Video ID with live embed preview.
 */

import { Youtube, CheckCircle2, AlertCircle } from 'lucide-react';
import { buildYouTubeEmbedUrl, extractYouTubeVideoId } from '@/services/youtube.service';

export function YouTubeVideoInput({
  youtubeVideoId,
  onChange
}: {
  youtubeVideoId: string;
  onChange: (value: string) => void;
}) {
  const trimmed = youtubeVideoId.trim();
  const parsedId = extractYouTubeVideoId(trimmed);
  const embedUrl = buildYouTubeEmbedUrl(trimmed);
  const hasInvalidInput = Boolean(trimmed && !parsedId);

  return (
    <div className="space-y-2.5 rounded-lg border border-red-200 bg-red-50/40 p-3">
      <div className="flex items-center gap-1.5 text-xs font-semibold text-red-950">
        <Youtube className="h-4 w-4 text-red-600" />
        YouTube Unlisted Video (URL or Video ID)
      </div>

      <input
        type="text"
        value={youtubeVideoId}
        onChange={(e) => onChange(e.target.value)}
        placeholder="Paste https://youtu.be/... or https://www.youtube.com/watch?v=..."
        className="w-full rounded-md border border-slate-300 bg-white px-3 py-1.5 font-mono text-xs"
      />

      <p className="text-[11px] text-slate-600">
        Set the video visibility to <strong>Unlisted</strong> in YouTube Studio and paste its link above.
      </p>

      {parsedId && embedUrl && (
        <div className="space-y-2">
          <p className="flex items-center gap-1 text-xs font-medium text-green-700">
            <CheckCircle2 className="h-3.5 w-3.5" /> Valid YouTube ID: <span className="font-mono">{parsedId}</span>
          </p>
          <div className="overflow-hidden rounded-lg border border-slate-200 bg-black aspect-video">
            <iframe
              src={embedUrl}
              title="YouTube Unlisted preview"
              className="h-full w-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            />
          </div>
        </div>
      )}

      {hasInvalidInput && (
        <p className="flex items-center gap-1 text-xs font-medium text-red-700">
          <AlertCircle className="h-3.5 w-3.5" /> Enter a valid YouTube link or 11-character video ID.
        </p>
      )}
    </div>
  );
}
