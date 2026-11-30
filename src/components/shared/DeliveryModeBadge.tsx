/**
 * @module src/components/shared/DeliveryModeBadge
 * @description Standardized Delivery Mode badge distinguishing TEAMS_ONLY vs RECORDED_AND_LIVE courses.
 */

import { Video, Users } from 'lucide-react';
import type { CourseDeliveryMode } from '@/types/domain';

export function DeliveryModeBadge({ mode }: { mode: CourseDeliveryMode }) {
  if (mode === 'TEAMS_ONLY') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 ring-1 ring-inset ring-indigo-200">
        <Users className="h-3.5 w-3.5" />
        Teams Live
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-700 ring-1 ring-inset ring-teal-200">
      <Video className="h-3.5 w-3.5" />
      Recorded + Live
    </span>
  );
}
