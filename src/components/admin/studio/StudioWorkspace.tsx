'use client';

/**
 * @module src/components/admin/studio/StudioWorkspace
 * @description 4-tab Admin Course Studio container coordinating Settings, Teams Live, Curriculum, and Quiz Builder.
 */

import { useState } from 'react';
import { StudioHeaderBar } from '@/components/admin/studio/StudioHeaderBar';
import { CourseSettingsTab } from '@/components/admin/studio/CourseSettingsTab';
import { TeamsScheduleTab } from '@/components/admin/studio/TeamsScheduleTab';
import { CurriculumBuilderTab } from '@/components/admin/studio/CurriculumBuilderTab';
import { QuizBuilderTab } from '@/components/admin/studio/QuizBuilderTab';
import type { CourseStudioDto } from '@/types/domain';

type StudioTab = 'settings' | 'teams' | 'curriculum' | 'quiz';

export function StudioWorkspace({ initialCourse }: { initialCourse: CourseStudioDto }) {
  const [course, setCourse] = useState<CourseStudioDto>(initialCourse);
  const [activeTab, setActiveTab] = useState<StudioTab>('curriculum');

  async function reloadCourse() {
    const res = await fetch(`/api/admin/courses/${course.id}`);
    const json = await res.json();
    if (res.ok && json.success) {
      setCourse(json.data.course);
    }
  }

  const tabs: Array<{ id: StudioTab; label: string }> = [
    { id: 'settings', label: 'Overview & Metadata' },
    { id: 'teams', label: 'Microsoft Teams Live' },
    { id: 'curriculum', label: `Curriculum Builder (${course.modules.length})` },
    { id: 'quiz', label: `Final Test Builder (${course.quiz?.questions.length ?? 0})` }
  ];

  return (
    <div className="space-y-6">
      <StudioHeaderBar
        course={course}
        onPublishChanged={(isPublished) => setCourse((prev) => ({ ...prev, isPublished }))}
      />

      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`rounded-lg px-4 py-2 text-sm font-semibold transition ${
              activeTab === tab.id
                ? 'bg-[#1E1B4B] text-white'
                : 'bg-white text-slate-700 hover:bg-slate-100 border border-slate-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {activeTab === 'settings' && (
        <CourseSettingsTab course={course} onSaved={(patch) => setCourse((prev) => ({ ...prev, ...patch }))} />
      )}
      {activeTab === 'teams' && (
        <TeamsScheduleTab
          courseId={course.id}
          initialSchedule={course.teamsSchedule}
          onSaved={(teamsSchedule) => setCourse((prev) => ({ ...prev, teamsSchedule }))}
        />
      )}
      {activeTab === 'curriculum' && (
        <CurriculumBuilderTab courseId={course.id} modules={course.modules} onReload={reloadCourse} />
      )}
      {activeTab === 'quiz' && (
        <QuizBuilderTab courseId={course.id} quiz={course.quiz} onReload={reloadCourse} />
      )}
    </div>
  );
}
