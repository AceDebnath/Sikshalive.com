/**
 * @module src/types/domain
 * @description Shared TypeScript domain contracts and standardized API response envelopes.
 * @related src/lib/api-response.ts, src/services/*
 */

export type UserRole = 'STUDENT' | 'ADMIN';
export type CourseDeliveryMode = 'TEAMS_ONLY' | 'RECORDED_AND_LIVE';
export type LessonItemType = 'VIDEO' | 'TEAMS_SESSION' | 'STUDY_MATERIAL';
export type LiveSessionStatus = 'LIVE_NOW' | 'UPCOMING' | 'COMPLETED';

export interface ApiErrorPayload {
  code: string;
  message: string;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: ApiErrorPayload;
}

export interface SessionUser {
  userId: string;
  email: string;
  fullName: string;
  role: UserRole;
  tokenVersion?: number;
}

export interface MaterialDto {
  id: string;
  fileName: string;
  fileUrl: string;
  fileSizeBytes: number;
  mimeType: string;
}

export interface LessonSummaryDto {
  id: string;
  moduleId: string;
  title: string;
  type: LessonItemType;
  orderIndex: number;
  videoDurationSec: number | null;
  teamsSessionAt: string | null;
  isCompleted?: boolean;
}

export interface LessonDetailDto extends LessonSummaryDto {
  contentMarkdown: string | null;
  youtubeVideoId: string | null;
  youtubeEmbedUrl: string | null;
  teamsJoinUrl: string | null;
  materials: MaterialDto[];
}

export interface ModuleDto {
  id: string;
  courseId: string;
  title: string;
  description: string | null;
  orderIndex: number;
  lessons: LessonDetailDto[];
}

export interface TeamsScheduleDto {
  id: string;
  sessionTitle: string;
  teamsMeetingUrl: string;
  scheduledAt: string | null;
  isActive: boolean;
  notes: string | null;
}

export interface QuizQuestionPublicDto {
  id: string;
  prompt: string;
  options: string[];
  points: number;
  orderIndex: number;
}

export interface QuizQuestionAdminDto extends QuizQuestionPublicDto {
  correctIndex: number;
}

export interface QuizAdminDto {
  id: string;
  title: string;
  timeLimitMinutes: number;
  isEnabled: boolean;
  questions: QuizQuestionAdminDto[];
}

export interface CourseStudioDto {
  id: string;
  slug: string;
  title: string;
  batchTag: string;
  description: string;
  thumbnailUrl: string | null;
  priceInr: number;
  deliveryMode: CourseDeliveryMode;
  isPublished: boolean;
  passingScorePct: number;
  requiredCompletionPct: number;
  teamsSchedule: TeamsScheduleDto | null;
  modules: ModuleDto[];
  quiz: QuizAdminDto | null;
}
