/**
 * @module src/app/api/admin/courses/[courseId]/modules/route
 * @description Appends a new module to a course syllabus.
 */

import { requireAdmin } from '@/lib/auth';
import { createModuleSchema } from '@/validations/curriculum.schema';
import { addModule } from '@/services/curriculum.service';
import { created, handleApiError } from '@/lib/api-response';

/** POST /api/admin/courses/[courseId]/modules | Admin Only | Body: { title, description? } */
export async function POST(request: Request, { params }: { params: Promise<{ courseId: string }> }) {
  try {
    await requireAdmin();
    const { courseId } = await params;
    const body = createModuleSchema.parse(await request.json());
    const mod = await addModule(courseId, body);
    return created({ module: mod });
  } catch (err) {
    return handleApiError(err);
  }
}
