/**
 * @module src/app/api/admin/modules/[moduleId]/lessons/route
 * @description Creates a polymorphic LessonItem (VIDEO, TEAMS_SESSION, or STUDY_MATERIAL) inside a module.
 */

import { requireAdmin } from '@/lib/auth';
import { createLessonSchema } from '@/validations/curriculum.schema';
import { addLessonToModule } from '@/services/curriculum.service';
import { created, handleApiError } from '@/lib/api-response';

/** POST /api/admin/modules/[moduleId]/lessons | Admin Only */
export async function POST(request: Request, { params }: { params: Promise<{ moduleId: string }> }) {
  try {
    await requireAdmin();
    const { moduleId } = await params;
    const body = createLessonSchema.parse(await request.json());
    const lesson = await addLessonToModule(moduleId, body);
    return created({ lesson });
  } catch (err) {
    return handleApiError(err);
  }
}
