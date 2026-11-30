'use client';

/**
 * @module src/components/admin/studio/QuestionEditorCard
 * @description Self-contained 4-option MCQ editor with visual green indicator on the selected correct option.
 */

import { useState } from 'react';
import { Trash2, Save, CheckCircle2 } from 'lucide-react';
import type { QuizQuestionAdminDto } from '@/types/domain';

export function QuestionEditorCard({
  index,
  question,
  onSave,
  onDelete
}: {
  index: number;
  question: QuizQuestionAdminDto;
  onSave: (q: QuizQuestionAdminDto) => Promise<void>;
  onDelete: (questionId: string) => Promise<void>;
}) {
  const [prompt, setPrompt] = useState(question.prompt);
  const [options, setOptions] = useState<[string, string, string, string]>([
    question.options[0] ?? '',
    question.options[1] ?? '',
    question.options[2] ?? '',
    question.options[3] ?? ''
  ]);
  const [correctIndex, setCorrectIndex] = useState(question.correctIndex);
  const [points, setPoints] = useState(question.points);
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);
    try {
      await onSave({ ...question, prompt, options, correctIndex, points });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-bold uppercase text-indigo-700">Question {index + 1}</span>
        <div className="flex items-center gap-2">
          <label className="text-xs text-slate-600">
            Pts:
            <input type="number" min={1} max={100} value={points} onChange={(e) => setPoints(Number(e.target.value))} className="ml-1 w-16 rounded border border-slate-300 px-2 py-0.5 text-xs" />
          </label>
          <button type="button" onClick={handleSave} disabled={saving} className="inline-flex items-center gap-1 rounded bg-[#1E1B4B] px-2.5 py-1 text-xs font-semibold text-white">
            <Save className="h-3.5 w-3.5" /> Save
          </button>
          <button type="button" onClick={() => onDelete(question.id)} className="rounded border border-red-200 p-1 text-red-600 hover:bg-red-50" aria-label="Delete question">
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <textarea rows={2} value={prompt} onChange={(e) => setPrompt(e.target.value)} className="mt-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />

      <div className="mt-3 grid gap-2 sm:grid-cols-2">
        {options.map((opt, oIdx) => {
          const isCorrect = correctIndex === oIdx;
          return (
            <div key={oIdx} className={`flex items-center gap-2 rounded-lg border p-2 ${isCorrect ? 'border-green-500 bg-green-50' : 'border-slate-200'}`}>
              <input type="radio" name={`correct-${question.id}`} checked={isCorrect} onChange={() => setCorrectIndex(oIdx)} />
              <input
                value={opt}
                onChange={(e) => {
                  const next = [...options] as [string, string, string, string];
                  next[oIdx] = e.target.value;
                  setOptions(next);
                }}
                placeholder={`Option ${String.fromCharCode(65 + oIdx)}`}
                className="flex-1 bg-transparent text-xs focus:outline-none"
              />
              {isCorrect && <CheckCircle2 className="h-4 w-4 shrink-0 text-green-700" />}
            </div>
          );
        })}
      </div>
    </div>
  );
}
