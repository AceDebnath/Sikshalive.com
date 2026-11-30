'use client';

/**
 * @module src/components/admin/studio/QuizBuilderTab
 * @description Panel D — Final Test enable toggle, countdown timer minutes, total points summary, and MCQ list.
 */

import { useEffect, useState } from 'react';
import { Plus, Save } from 'lucide-react';
import { QuestionEditorCard } from '@/components/admin/studio/QuestionEditorCard';
import { useToast } from '@/components/shared/ToastProvider';
import type { QuizAdminDto, QuizQuestionAdminDto } from '@/types/domain';

export function QuizBuilderTab({
  courseId,
  quiz,
  onReload
}: {
  courseId: string;
  quiz: QuizAdminDto | null;
  onReload: () => Promise<void>;
}) {
  const { showToast } = useToast();
  const [title, setTitle] = useState(quiz?.title ?? 'Final Assessment');
  const [timeLimitMinutes, setTimeLimitMinutes] = useState(quiz?.timeLimitMinutes ?? 20);
  const [isEnabled, setIsEnabled] = useState(quiz?.isEnabled ?? false);
  const [newPrompt, setNewPrompt] = useState('');

  const questions = quiz?.questions ?? [];
  const totalPoints = questions.reduce((sum, q) => sum + q.points, 0);

  useEffect(() => {
    setTitle(quiz?.title ?? 'Final Assessment');
    setTimeLimitMinutes(quiz?.timeLimitMinutes ?? 20);
    setIsEnabled(quiz?.isEnabled ?? false);
  }, [quiz?.title, quiz?.timeLimitMinutes, quiz?.isEnabled]);

  async function showResponseError(res: Response, fallback: string) {
    const json = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
    showToast(json?.error?.message ?? fallback, 'error');
  }

  async function saveSettings(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch(`/api/admin/courses/${courseId}/quiz/questions`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, timeLimitMinutes, isEnabled })
    });
    if (res.ok) {
      await onReload();
      showToast('Final Test settings saved!', 'success');
    } else {
      await showResponseError(res, 'Could not save Final Test settings');
    }
  }

  async function addQuestion(e: React.FormEvent) {
    e.preventDefault();
    if (!newPrompt.trim()) return;
    const res = await fetch(`/api/admin/courses/${courseId}/quiz/questions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        prompt: newPrompt.trim(),
        options: ['Option A', 'Option B', 'Option C', 'Option D'],
        correctIndex: 0,
        points: 20
      })
    });
    if (res.ok) {
      setNewPrompt('');
      await onReload();
      showToast('MCQ question added!', 'success');
    } else {
      await showResponseError(res, 'Could not add question');
    }
  }

  async function updateQuestion(q: QuizQuestionAdminDto) {
    const res = await fetch(`/api/admin/courses/${courseId}/quiz/questions`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        questionId: q.id,
        prompt: q.prompt,
        options: q.options,
        correctIndex: q.correctIndex,
        points: q.points
      })
    });
    if (res.ok) {
      await onReload();
      showToast('Question updated!', 'success');
    } else {
      await showResponseError(res, 'Could not update question');
    }
  }

  async function deleteQuestion(questionId: string) {
    const res = await fetch(`/api/admin/courses/${courseId}/quiz/questions`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ questionId })
    });
    if (res.ok) {
      await onReload();
      showToast('Question deleted.', 'success');
    } else {
      await showResponseError(res, 'Could not delete question');
    }
  }

  return (
    <div className="space-y-6">
      <form onSubmit={saveSettings} className="flex flex-wrap items-end gap-4 rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs font-semibold text-slate-700">Assessment Title</label>
          <input value={title} onChange={(e) => setTitle(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-slate-700">Time Limit (min)</label>
          <input type="number" min={1} max={180} value={timeLimitMinutes} onChange={(e) => setTimeLimitMinutes(Number(e.target.value))} className="mt-1 w-28 rounded-lg border border-slate-300 px-3 py-2 text-sm" />
        </div>
        <label className="flex cursor-pointer items-center gap-2 pb-2 text-sm font-medium text-slate-700">
          <input type="checkbox" checked={isEnabled} onChange={(e) => setIsEnabled(e.target.checked)} />
          Enable Final Test
        </label>
        <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E1B4B] px-4 py-2 text-sm font-semibold text-white">
          <Save className="h-4 w-4" /> Save
        </button>
      </form>

      <div className="flex items-center justify-between text-sm text-slate-600">
        <span>{questions.length} MCQ Question(s)</span>
        <span className="font-bold text-indigo-950">Total Points: {totalPoints}</span>
      </div>

      <form onSubmit={addQuestion} className="flex gap-2">
        <input value={newPrompt} onChange={(e) => setNewPrompt(e.target.value)} placeholder="Type a new MCQ prompt to add..." className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
        <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-500">
          <Plus className="h-4 w-4" /> Add MCQ Question
        </button>
      </form>

      <div className="space-y-4">
        {questions.map((q, idx) => (
          <QuestionEditorCard key={q.id} index={idx} question={q} onSave={updateQuestion} onDelete={deleteQuestion} />
        ))}
      </div>
    </div>
  );
}
