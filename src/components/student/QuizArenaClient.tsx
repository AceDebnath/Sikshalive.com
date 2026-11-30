'use client';

/**
 * @module src/components/student/QuizArenaClient
 * @description Timed Final Assessment Arena with countdown auto-submit, server-side grading, and retake loop.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Award, Clock, CheckCircle2, XCircle, RotateCcw, Loader2 } from 'lucide-react';
import { useToast } from '@/components/shared/ToastProvider';
import type { QuizQuestionPublicDto } from '@/types/domain';

interface QuizResult {
  scorePct: number;
  passingScorePct: number;
  passed: boolean;
  certificate: { certificateCode: string } | null;
  review: Array<{
    questionId: string;
    prompt: string;
    options: string[];
    selectedIndex: number | null;
    correctIndex: number;
    isCorrect: boolean;
  }>;
}

export function QuizArenaClient({ courseId, courseTitle }: { courseId: string; courseTitle: string }) {
  const { showToast } = useToast();
  const [attemptId, setAttemptId] = useState<string | null>(null);
  const [quizTitle, setQuizTitle] = useState('Final Assessment');
  const [questions, setQuestions] = useState<QuizQuestionPublicDto[]>([]);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [remainingSec, setRemainingSec] = useState<number>(0);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<QuizResult | null>(null);
  const autoSubmittedAttemptRef = useRef<string | null>(null);

  const handleSubmit = useCallback(async () => {
    if (!attemptId || submitting || result) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/courses/${courseId}/quiz/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ attemptId, answers })
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        showToast(json.error?.message ?? 'Failed to submit test', 'error');
        if (json.error?.code === 'TIME_EXPIRED' || json.error?.code === 'ALREADY_SUBMITTED') {
          setAttemptId(null);
        }
        return;
      }
      setResult(json.data);
      showToast(json.data.passed ? 'Congratulations! You passed!' : 'Test graded. Review your answers below.', json.data.passed ? 'success' : 'info');
    } finally {
      setSubmitting(false);
    }
  }, [attemptId, answers, courseId, result, showToast, submitting]);

  useEffect(() => {
    if (!attemptId || result) return;
    if (remainingSec <= 0) {
      if (autoSubmittedAttemptRef.current !== attemptId) {
        autoSubmittedAttemptRef.current = attemptId;
        void handleSubmit();
      }
      return;
    }
    const timer = setInterval(() => setRemainingSec((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(timer);
  }, [attemptId, remainingSec, result, handleSubmit]);

  async function startAssessment() {
    setLoading(true);
    setResult(null);
    setAnswers({});
    autoSubmittedAttemptRef.current = null;
    try {
      const res = await fetch(`/api/courses/${courseId}/quiz/start`, { method: 'POST' });
      const json = await res.json();
      if (!res.ok || !json.success) {
        showToast(json.error?.message ?? 'Cannot start Final Test', 'error');
        return;
      }
      setAttemptId(json.data.attemptId);
      setQuizTitle(json.data.quizTitle);
      setQuestions(json.data.questions);
      setRemainingSec(json.data.remainingSeconds);
    } finally {
      setLoading(false);
    }
  }

  const mins = Math.floor(remainingSec / 60);
  const secs = remainingSec % 60;

  if (!attemptId && !result) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
        <Award className="mx-auto h-12 w-12 text-amber-600" />
        <h1 className="mt-4 text-2xl font-bold text-indigo-950">{courseTitle} — Final Assessment</h1>
        <p className="mt-2 text-sm text-slate-600">
          Your countdown timer starts on the server when you click Start Final Assessment and auto-submits at 00:00.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href={`/learn/${courseId}`} className="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700">
            Back to Course
          </Link>
          <button
            type="button"
            disabled={loading}
            onClick={startAssessment}
            className="inline-flex items-center gap-2 rounded-lg bg-[#1E1B4B] px-6 py-2.5 text-sm font-semibold text-white hover:bg-indigo-900"
          >
            {loading && <Loader2 className="h-4 w-4 animate-spin" />}
            Start Final Assessment
          </button>
        </div>
      </div>
    );
  }

  if (result) {
    return (
      <div className="space-y-6">
        <div className={`rounded-2xl border p-6 ${result.passed ? 'border-green-200 bg-green-50' : 'border-red-200 bg-red-50'}`}>
          <h1 className="text-2xl font-extrabold text-slate-900">
            {result.passed ? 'Assessment Passed!' : 'Did Not Meet Passing Threshold'}
          </h1>
          <p className="mt-1 text-sm text-slate-700">
            Your Score: <strong>{result.scorePct}%</strong> (Required: {result.passingScorePct}%)
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            {result.passed && result.certificate ? (
              <Link
                href={`/certificates/${result.certificate.certificateCode}`}
                className="inline-flex items-center gap-2 rounded-lg bg-green-700 px-5 py-2.5 text-sm font-semibold text-white hover:bg-green-800"
              >
                <Award className="h-4 w-4" /> View & Print Certificate
              </Link>
            ) : (
              <button
                type="button"
                onClick={startAssessment}
                className="inline-flex items-center gap-2 rounded-lg bg-[#1E1B4B] px-5 py-2.5 text-sm font-semibold text-white"
              >
                <RotateCcw className="h-4 w-4" /> Retake Test
              </button>
            )}
            <Link href={`/learn/${courseId}`} className="rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700">
              Return to Course
            </Link>
          </div>
        </div>

        <div className="space-y-4">
          {result.review.map((item, idx) => (
            <div key={item.questionId} className="rounded-xl border border-slate-200 bg-white p-5">
              <div className="flex items-start justify-between gap-2">
                <p className="font-semibold text-slate-900">Q{idx + 1}. {item.prompt}</p>
                {item.isCorrect ? <CheckCircle2 className="h-5 w-5 shrink-0 text-green-700" /> : <XCircle className="h-5 w-5 shrink-0 text-red-600" />}
              </div>
              <p className="mt-2 text-xs text-slate-600">
                Your Answer: <strong>{item.selectedIndex !== null ? item.options[item.selectedIndex] : 'Unanswered'}</strong> •
                Correct Answer: <strong className="text-green-700">{item.options[item.correctIndex]}</strong>
              </p>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="sticky top-16 z-30 flex items-center justify-between rounded-xl border border-indigo-200 bg-[#1E1B4B] px-5 py-3 text-white shadow">
        <h1 className="text-sm font-bold sm:text-base">{quizTitle}</h1>
        <div className="flex items-center gap-2 font-mono text-base font-bold text-amber-400">
          <Clock className="h-4 w-4" />
          {mins.toString().padStart(2, '0')}:{secs.toString().padStart(2, '0')}
        </div>
      </div>

      {questions.map((q, idx) => (
        <div key={q.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="font-semibold text-indigo-950">
            Q{idx + 1}. {q.prompt} <span className="text-xs text-slate-400">({q.points} pts)</span>
          </p>
          <div className="mt-3 space-y-2">
            {q.options.map((opt, oIdx) => (
              <label
                key={oIdx}
                className={`flex cursor-pointer items-center gap-3 rounded-lg border px-3.5 py-2.5 text-sm ${
                  answers[q.id] === oIdx ? 'border-indigo-600 bg-indigo-50 font-medium text-indigo-950' : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <input
                  type="radio"
                  name={q.id}
                  checked={answers[q.id] === oIdx}
                  onChange={() => setAnswers((prev) => ({ ...prev, [q.id]: oIdx }))}
                />
                <span>{opt}</span>
              </label>
            ))}
          </div>
        </div>
      ))}

      <div className="flex justify-end">
        <button
          type="button"
          disabled={submitting}
          onClick={handleSubmit}
          className="inline-flex items-center gap-2 rounded-lg bg-amber-600 px-6 py-3 text-sm font-bold text-white hover:bg-amber-500 disabled:opacity-60"
        >
          {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
          Submit Final Test
        </button>
      </div>
    </div>
  );
}
