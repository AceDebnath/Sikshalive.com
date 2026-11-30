'use client';

/**
 * @module src/components/admin/studio/LessonItemRow
 * @description Single lesson row with type icon, Up/Down reorder buttons, Move to Module dropdown, and Edit/Delete actions.
 */

import { ArrowUp, ArrowDown, Edit3, Trash2, Video, Users, FileText } from 'lucide-react';
import type { LessonDetailDto, ModuleDto } from '@/types/domain';

export function LessonItemRow({
  lesson,
  index,
  totalInModule,
  allModules,
  onEdit,
  onDelete,
  onMoveVertical,
  onMoveToModule
}: {
  lesson: LessonDetailDto;
  index: number;
  totalInModule: number;
  allModules: ModuleDto[];
  onEdit: (lesson: LessonDetailDto) => void;
  onDelete: (lessonId: string) => void;
  onMoveVertical: (lessonId: string, direction: -1 | 1) => void;
  onMoveToModule: (lessonId: string, targetModuleId: string) => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm">
      <div className="flex items-center gap-2.5">
        {lesson.type === 'VIDEO' && <Video className="h-4 w-4 text-teal-700" />}
        {lesson.type === 'TEAMS_SESSION' && <Users className="h-4 w-4 text-indigo-600" />}
        {lesson.type === 'STUDY_MATERIAL' && <FileText className="h-4 w-4 text-amber-600" />}
        <div>
          <p className="font-semibold text-slate-900">{lesson.title}</p>
          <p className="text-[11px] uppercase text-slate-500">
            {lesson.type.replace('_', ' ')} • {lesson.materials.length} PDF(s)
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <button type="button" disabled={index === 0} onClick={() => onMoveVertical(lesson.id, -1)} className="rounded border border-slate-200 bg-white p-1 text-slate-600 disabled:opacity-30" aria-label="Move lesson up">
          <ArrowUp className="h-3.5 w-3.5" />
        </button>
        <button type="button" disabled={index === totalInModule - 1} onClick={() => onMoveVertical(lesson.id, 1)} className="rounded border border-slate-200 bg-white p-1 text-slate-600 disabled:opacity-30" aria-label="Move lesson down">
          <ArrowDown className="h-3.5 w-3.5" />
        </button>

        {allModules.length > 1 && (
          <select
            value={lesson.moduleId}
            onChange={(e) => onMoveToModule(lesson.id, e.target.value)}
            aria-label="Move lesson to another module"
            className="rounded border border-slate-200 bg-white px-2 py-1 text-xs text-slate-700"
          >
            {allModules.map((m, idx) => (
              <option key={m.id} value={m.id}>
                Move → M{idx + 1}
              </option>
            ))}
          </select>
        )}

        <button type="button" onClick={() => onEdit(lesson)} className="rounded border border-indigo-200 bg-white p-1.5 text-indigo-700 hover:bg-indigo-50" aria-label="Edit lesson">
          <Edit3 className="h-3.5 w-3.5" />
        </button>
        <button type="button" onClick={() => onDelete(lesson.id)} className="rounded border border-red-200 bg-white p-1.5 text-red-600 hover:bg-red-50" aria-label="Delete lesson">
          <Trash2 className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
