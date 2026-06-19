import type { Tables } from "@/types/database.types";

export type MainCategory = "개인" | "학교" | "회사";
export const DEFAULT_MAIN_CATEGORIES: MainCategory[] = ["개인", "학교", "회사"];
/** @deprecated buildMainCategoryOptions() 사용 */
export const MAIN_CATEGORY_ORDER: MainCategory[] = DEFAULT_MAIN_CATEGORIES;

export type GroupRow = Tables<"groups">;
export type ScheduleRow = Tables<"schedules">;
export type TaskRow = Tables<"tasks">;

export type ScheduleWithGroup = ScheduleRow & {
  groups: Pick<GroupRow, "main_category" | "sub_category" | "color_code" | "symbol"> | null;
};

export type TaskWithGroup = TaskRow & {
  groups: Pick<GroupRow, "main_category" | "sub_category" | "color_code" | "symbol"> | null;
};

export interface TaskWarningState {
  taskId: number;
  uncompletedCount: number;
  showWarning: boolean;
}

export type RecurrenceType = "daily" | "weekly" | "monthly";

export const MAIN_CATEGORY_LABELS: Record<
  MainCategory,
  { en: string; notifyMinutes: number }
> = {
  개인: { en: "Personal", notifyMinutes: 60 },
  학교: { en: "School", notifyMinutes: 30 },
  회사: { en: "Company", notifyMinutes: 10 },
};

export const BRIEFING_TIMES = {
  night: { hour: 23, minute: 30 },
  morning: { hour: 6, minute: 40 },
} as const;
