import type { TaskRow, TaskWarningState } from "@/types/app.types";

/**
 * Option B: 미완료 태스크는 원래 deadline 날짜에 유지.
 * task_completions 테이블 추가 전: 반복 태스크가 deadline 2일 이상 지났고 미완료면 경고.
 */
export function shouldShowTaskWarning(task: Pick<TaskRow, "id" | "is_recurring" | "is_completed" | "deadline">): boolean {
  if (!task.is_recurring || task.is_completed) return false;

  const deadline = new Date(task.deadline);
  const now = new Date();
  const daysPast = Math.floor((now.getTime() - deadline.getTime()) / (1000 * 60 * 60 * 24));

  return daysPast >= 2;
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
