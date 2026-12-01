/**
 * @module src/app/(student)/learn/[courseId]/test/page
 * @description Route 08 (/learn/[courseId]/test) — Final Assessment Arena page shell.
 */

import { redirect } from 'next/navigation';
import { getSessionUser } from '@/lib/auth';
import { getCourseSummaryForTest } from '@/services/quiz.service';
import { QuizArenaClient } from '@/components/student/QuizArenaClient';

export default async function FinalTestPage({ params }: { params: Promise<{ courseId: string }> }) {
  const { courseId } = await params;
  const session = await getSessionUser();
  if (!session) redirect('/login');

  const course = await getCourseSummaryForTest(session, courseId);
  if (!course) redirect('/dashboard');

  return (
    <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <QuizArenaClient courseId={course.id} courseTitle={course.title} />
    </main>
  );
}
