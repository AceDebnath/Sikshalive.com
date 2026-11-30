'use client';

/**
 * @module src/app/(auth)/login/page
 * @description Route 02 (/login) — Unified Sign-In Portal with automatic role-based redirect.
 */

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { GraduationCap, Loader2 } from 'lucide-react';
import { useToast } from '@/components/shared/ToastProvider';

export default function LoginPage() {
  const router = useRouter();
  const { showToast } = useToast();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        showToast(json.error?.message ?? 'Sign-in failed', 'error');
        return;
      }
      showToast('Signed in successfully!', 'success');
      const nextParam = new URLSearchParams(window.location.search).get('next');
      const safeNext =
        nextParam && nextParam.startsWith('/') && !nextParam.startsWith('//') ? nextParam : null;
      const target =
        json.data.user?.role === 'ADMIN'
          ? safeNext ?? json.data.redirectTo
          : safeNext && !safeNext.startsWith('/admin')
            ? safeNext
            : json.data.redirectTo;
      router.push(target);
      router.refresh();
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 px-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <Link href="/" className="flex items-center gap-2 font-bold text-indigo-950">
          <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-amber-500 text-indigo-950">
            <GraduationCap className="h-5 w-5" />
          </span>
          <span className="text-xl">SikshaLive</span>
        </Link>

        <h1 className="mt-6 text-2xl font-bold text-indigo-950">Welcome back</h1>
        <p className="mt-1 text-sm text-slate-600">Sign in to access your live classes, notes, and certificates.</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-700">Email Address</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="student@sikshalive.in"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-700">Password</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-indigo-600 focus:outline-none"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#1E1B4B] px-4 py-2.5 text-sm font-semibold text-white hover:bg-indigo-900 disabled:opacity-60"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Sign In
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          New to SikshaLive?{' '}
          <Link href="/register" className="font-semibold text-indigo-700 hover:underline">
            Create a student account
          </Link>
        </p>
      </div>
    </div>
  );
}
