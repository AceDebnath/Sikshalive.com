'use client';

/**
 * @module src/components/admin/studio/ModuleAccordionCard
 * @description Module header bar with inline rename, Move Up/Down, delete confirmation, and polymorphic lesson list.
 */

import { useState } from 'react';
import { ArrowUp, ArrowDown, Plus, Trash2, Check } from 'lucide-react';
import { LessonItemRow } from '@/components/admin/studio/LessonItemRow';
import type { LessonDetailDto, ModuleDto } from '@/types/domain';

export function ModuleAccordionCard({
  mod,
  index,
  totalModules,
  allModules,
  onRename,
  onDeleteModule,
  onMoveModule,
  onAddLesson,
  onEditLesson,
  onDeleteLesson,
  onMoveLessonVertical,
  onMoveLessonToModule
}: {
  mod: ModuleDto;
  index: number;
  totalModules: number;
  allModules: ModuleDto[];
  onRename: (moduleId: string, title: string) => void;
  onDeleteModule: (moduleId: string) => void;
  onMoveModule: (index: number, direction: -1 | 1) => void;
  onAddLesson: (moduleId: string) => void;
  onEditLesson: (lesson: LessonDetailDto) => void;
  onDeleteLesson: (lessonId: string) => void;
  onMoveLessonVertical: (moduleId: string, lessonId: string, direction: -1 | 1) => void;
  onMoveLessonToModule: (lessonId: string, targetModuleId: string) => void;
}) {
  const [editingTitle, setEditingTitle] = useState(false);
  const [draftTitle, setDraftTitle] = useState(mod.title);

  function saveRename() {
    if (draftTitle.trim() && draftTitle !== mod.title) {
      onRename(mod.id, draftTitle.trim());
    }
    setEditingTitle(false);
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2">
          <span className="rounded bg-indigo-100 px-2 py-0.5 text-xs font-bold text-indigo-900">M{index + 1}</span>
          {editingTitle ? (
            <div className="flex items-center gap-1.5">
              <input value={draftTitle} onChange={(e) => setDraftTitle(e.target.value)} className="rounded border border-indigo-400 px-2 py-1 text-sm font-semibold" />
              <button type="button" onClick={saveRename} className="rounded bg-green-700 p-1 text-white"><Check className="h-3.5 w-3.5" /></button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setDraftTitle(mod.title);
                setEditingTitle(true);
              }}
              className="text-left text-base font-bold text-indigo-950 hover:underline"
            >
              {mod.title}
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5">
          <button type="button" disabled={index === 0} onClick={() => onMoveModule(index, -1)} className="rounded border border-slate-200 p-1 text-slate-600 disabled:opacity-30" aria-label="Move module up">
            <ArrowUp className="h-3.5 w-3.5" />
          </button>
          <button type="button" disabled={index === totalModules - 1} onClick={() => onMoveModule(index, 1)} className="rounded border border-slate-200 p-1 text-slate-600 disabled:opacity-30" aria-label="Move module down">
            <ArrowDown className="h-3.5 w-3.5" />
          </button>
          <button type="button" onClick={() => onAddLesson(mod.id)} className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-800 hover:bg-indigo-100">
            <Plus className="h-3.5 w-3.5" /> Add Lesson Item
          </button>
          <button type="button" onClick={() => onDeleteModule(mod.id)} className="rounded border border-red-200 p-1 text-red-600 hover:bg-red-50" aria-label="Delete module">
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      <div className="mt-3 space-y-2">
        {mod.lessons.map((lesson, lIdx) => (
          <LessonItemRow
            key={lesson.id}
            lesson={lesson}
            index={lIdx}
            totalInModule={mod.lessons.length}
            allModules={allModules}
            onEdit={onEditLesson}
            onDelete={onDeleteLesson}
            onMoveVertical={(lessonId, dir) => onMoveLessonVertical(mod.id, lessonId, dir)}
            onMoveToModule={onMoveLessonToModule}
          />
        ))}
        {mod.lessons.length === 0 && (
          <p className="py-3 text-center text-xs text-slate-400">No lesson items yet. Click &ldquo;+ Add Lesson Item&rdquo; above.</p>
        )}
      </div>
    </div>
  );
}
