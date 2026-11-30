/**
 * @module src/services/youtube.service
 * @description Utilities for parsing YouTube Unlisted links/IDs and building privacy-enhanced embed URLs.
 * @related src/components/admin/studio/YouTubeVideoInput.tsx, src/components/student/VideoLessonStage.tsx
 */

const YOUTUBE_ID_REGEX = /^[A-Za-z0-9_-]{11}$/;

/**
 * Extracts a canonical 11-character YouTube video ID from a URL (watch, youtu.be, embed, live, shorts)
 * or returns the raw ID if it already matches the YouTube ID format.
 */
export function extractYouTubeVideoId(input: string | null | undefined): string | null {
  if (!input) return null;
  const trimmed = input.trim();
  if (!trimmed) return null;

  if (YOUTUBE_ID_REGEX.test(trimmed)) {
    return trimmed;
  }

  try {
    const url = new URL(trimmed);
    const host = url.hostname.replace(/^www\./, '').toLowerCase();

    if (host === 'youtu.be') {
      const candidate = url.pathname.split('/').filter(Boolean)[0] ?? '';
      return YOUTUBE_ID_REGEX.test(candidate) ? candidate : null;
    }

    if (host === 'youtube.com' || host === 'm.youtube.com' || host === 'youtube-nocookie.com') {
      const vParam = url.searchParams.get('v');
      if (vParam && YOUTUBE_ID_REGEX.test(vParam)) {
        return vParam;
      }

      const parts = url.pathname.split('/').filter(Boolean);
      if (parts.length >= 2 && ['embed', 'shorts', 'live', 'v'].includes(parts[0])) {
        const candidate = parts[1];
        return YOUTUBE_ID_REGEX.test(candidate) ? candidate : null;
      }
    }
  } catch {
    return null;
  }

  return null;
}

/**
 * Builds a privacy-enhanced YouTube embed URL for an Unlisted lecture video.
 */
export function buildYouTubeEmbedUrl(videoIdOrUrl: string | null | undefined): string | null {
  const id = extractYouTubeVideoId(videoIdOrUrl);
  if (!id) return null;
  return `https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1`;
}
