import type { TaskRow, TaskWarningState } from "@/types/app.types";
import { shouldShowRecurringWarning } from "@/lib/tasks/recurrence";

export function shouldShowTaskWarning(
  task: Pick<
    TaskRow,
    | "id"
    | "is_recurring"
    | "is_completed"
    | "deadline"
    | "recurrence_type"
    | "recurrence_days"
    | "recurrence_date"
    | "completed_at"
  >,
): boolean {
  return shouldShowRecurringWarning(task);
}

export function evaluateTaskWarning(
  taskId: number,
  lastThreeOccurrences: Array<{ completed_at: string | null }>,
): TaskWarningState | null {
  if (lastThreeOccurrences.length < 3) return null;

  const uncompletedCount = lastThreeOccurrences.filter(
    (o) => o.completed_at === null,
  ).length;

  return {
    taskId,
    uncompletedCount,
    showWarning: uncompletedCount >= 2,
  };
}

export function taskItemClassName(options: {
  isCompleted: boolean;
  showWarning: boolean;
}): string {
  const classes: string[] = [];
  if (options.isCompleted) classes.push("task-completed");
  if (options.showWarning) classes.push("task-warning");
  return classes.join(" ");
}
