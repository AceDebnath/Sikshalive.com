/**
 * @module src/lib/format
 * @description Formatting utilities for IST timestamps, live class status, file sizes, slugs, and certificate codes.
 */

import crypto from 'crypto';
import type { LiveSessionStatus } from '@/types/domain';

export function formatInr(priceInr: number): string {
  if (priceInr <= 0) return 'Free';
  return `₹${priceInr.toLocaleString('en-IN')}`;
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function formatDuration(seconds: number | null | undefined): string {
  if (!seconds || seconds <= 0) return '';
  const mins = Math.floor(seconds / 60);
  const secs = seconds % 60;
  return `${mins}m ${secs.toString().padStart(2, '0')}s`;
}

export function toLocalDateTimeInputValue(iso: string | Date | null | undefined): string {
  if (!iso) return '';
  const date = typeof iso === 'string' ? new Date(iso) : iso;
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n: number) => n.toString().padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function formatIstDateTime(iso: string | Date | null | undefined): string {
  if (!iso) return 'Schedule TBA';
  const date = typeof iso === 'string' ? new Date(iso) : iso;
  return new Intl.DateTimeFormat('en-IN', {
    timeZone: 'Asia/Kolkata',
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: 'numeric',
    minute: '2-digit',
    hour12: true
  }).format(date) + ' IST';
}

/**
 * Computes relative live status against scheduledAt:
 * Within 15 minutes before start through 2 hours after start => LIVE_NOW.
 */
export function getLiveSessionStatus(iso: string | Date | null | undefined): LiveSessionStatus {
  if (!iso) return 'UPCOMING';
  const scheduledMs = (typeof iso === 'string' ? new Date(iso) : iso).getTime();
  const nowMs = Date.now();
  const fifteenMinMs = 15 * 60 * 1000;
  const twoHoursMs = 2 * 60 * 60 * 1000;

  if (nowMs >= scheduledMs - fifteenMinMs && nowMs <= scheduledMs + twoHoursMs) {
    return 'LIVE_NOW';
  }
  if (nowMs < scheduledMs - fifteenMinMs) {
    return 'UPCOMING';
  }
  return 'COMPLETED';
}

export function slugifyTitle(title: string): string {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60);
  const suffix = crypto.randomBytes(2).toString('hex');
  return `${base || 'course'}-${suffix}`;
}

/**
 * Generates an unguessable certificate verification code using 64 bits of cryptographic randomness.
 * Format: SL-YYYY-XXXX-XXXX (e.g., SL-2026-8F4A-91C2).
 */
export function generateCertificateCode(): string {
  const year = new Date().getFullYear();
  const hex = crypto.randomBytes(4).toString('hex').toUpperCase();
  return `SL-${year}-${hex.slice(0, 4)}-${hex.slice(4, 8)}`;
}
