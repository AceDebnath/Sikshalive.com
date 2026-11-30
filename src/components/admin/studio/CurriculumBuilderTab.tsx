'use client';

/**
 * @module src/components/admin/studio/CurriculumBuilderTab
 * @description Panel C — Manages ordered modules, "+ Add Module", optimistic reordering, and LessonEditorDrawer.
 */

import { useState } from 'react';
import { Plus } from 'lucide-react';
import { ModuleAccordionCard } from '@/components/admin/studio/ModuleAccordionCard';
import { LessonEditorDrawer } from '@/components/admin/studio/LessonEditorDrawer';
import { useToast } from '@/components/shared/ToastProvider';
import type { LessonDetailDto, ModuleDto } from '@/types/domain';

export function CurriculumBuilderTab({
  courseId,
  modules,
  onReload
}: {
  courseId: string;
  modules: ModuleDto[];
  onReload: () => Promise<void>;
}) {
  const { showToast } = useToast();
  const [newModTitle, setNewModTitle] = useState('');
  const [drawerState, setDrawerState] = useState<{ moduleId: string; lesson: LessonDetailDto | null } | null>(null);

  async function parseError(res: Response, fallback: string) {
    const json = (await res.json().catch(() => null)) as { error?: { message?: string } } | null;
    showToast(json?.error?.message ?? fallback, 'error');
  }

  async function handleAddModule(e: React.FormEvent) {
    e.preventDefault();
    if (!newModTitle.trim()) return;
    const res = await fetch(`/api/admin/courses/${courseId}/modules`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title: newModTitle.trim() })
    });
    if (res.ok) {
      setNewModTitle('');
      await onReload();
      showToast('Module added!', 'success');
    } else {
      await parseError(res, 'Could not add module');
    }
  }

  async function handleRenameModule(moduleId: string, title: string) {
    const res = await fetch(`/api/admin/courses/${courseId}/modules/${moduleId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title })
    });
    if (res.ok) await onReload();
    else await parseError(res, 'Could not rename module');
  }

  async function handleDeleteModule(moduleId: string) {
    if (!window.confirm('Delete this module and all its lessons?')) return;
    const res = await fetch(`/api/admin/courses/${courseId}/modules/${moduleId}`, { method: 'DELETE' });
    if (res.ok) {
      await onReload();
      showToast('Module deleted.', 'success');
    } else {
      await parseError(res, 'Could not delete module');
    }
  }

  async function handleMoveModule(index: number, direction: -1 | 1) {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= modules.length) return;
    const next = [...modules];
    [next[index], next[targetIdx]] = [next[targetIdx], next[index]];
    const res = await fetch(`/api/admin/courses/${courseId}/modules/reorder`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ orderedModuleIds: next.map((m) => m.id) })
    });
    if (res.ok) await onReload();
    else await parseError(res, 'Could not reorder modules');
  }

  async function handleDeleteLesson(lessonId: string) {
    if (!window.confirm('Delete this lesson item?')) return;
    const res = await fetch(`/api/admin/lessons/${lessonId}`, { method: 'DELETE' });
    if (res.ok) {
      await onReload();
      showToast('Lesson deleted.', 'success');
    } else {
      await parseError(res, 'Could not delete lesson');
    }
  }

  async function handleMoveLessonVertical(moduleId: string, lessonId: string, direction: -1 | 1) {
    const mod = modules.find((m) => m.id === moduleId);
    if (!mod) return;
    const idx = mod.lessons.findIndex((l) => l.id === lessonId);
    const targetIdx = idx + direction;
    if (idx < 0 || targetIdx < 0 || targetIdx >= mod.lessons.length) return;
    const next = [...mod.lessons];
    [next[idx], next[targetIdx]] = [next[targetIdx], next[idx]];
    const res = await fetch('/api/admin/lessons/reorder', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetModuleId: moduleId, orderedLessonIds: next.map((l) => l.id) })
    });
    if (res.ok) await onReload();
    else await parseError(res, 'Could not reorder lessons');
  }

  async function handleMoveLessonToModule(lessonId: string, targetModuleId: string) {
    const targetMod = modules.find((m) => m.id === targetModuleId);
    if (!targetMod) return;
    const orderedLessonIds = [...targetMod.lessons.map((l) => l.id).filter((id) => id !== lessonId), lessonId];
    const res = await fetch('/api/admin/lessons/reorder', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ targetModuleId, orderedLessonIds })
    });
    if (res.ok) {
      await onReload();
      showToast('Lesson moved across modules!', 'success');
    } else {
      await parseError(res, 'Could not move lesson');
    }
  }

  return (
    <div className="space-y-4">
      <form onSubmit={handleAddModule} className="flex flex-wrap gap-2 rounded-xl border border-slate-200 bg-white p-4">
        <input
          value={newModTitle}
          onChange={(e) => setNewModTitle(e.target.value)}
          placeholder="New module title (e.g., Module 4: Electrostatics)..."
          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <button type="submit" className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E1B4B] px-4 py-2 text-sm font-semibold text-white">
          <Plus className="h-4 w-4" /> Add Module
        </button>
      </form>

      {modules.map((mod, idx) => (
        <ModuleAccordionCard
          key={mod.id}
          mod={mod}
          index={idx}
          totalModules={modules.length}
          allModules={modules}
          onRename={handleRenameModule}
          onDeleteModule={handleDeleteModule}
          onMoveModule={handleMoveModule}
          onAddLesson={(moduleId) => setDrawerState({ moduleId, lesson: null })}
          onEditLesson={(lesson) => setDrawerState({ moduleId: lesson.moduleId, lesson })}
          onDeleteLesson={handleDeleteLesson}
          onMoveLessonVertical={handleMoveLessonVertical}
          onMoveLessonToModule={handleMoveLessonToModule}
        />
      ))}

      {drawerState && (
        <LessonEditorDrawer
          moduleId={drawerState.moduleId}
          editingLesson={drawerState.lesson}
          onClose={() => setDrawerState(null)}
          onSaved={async () => {
            setDrawerState(null);
            await onReload();
          }}
        />
      )}
    </div>
  );
}
