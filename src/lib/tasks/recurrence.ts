import { isSameKstDay, toKstDate } from "@/lib/date/calendar";
import type { TaskRow } from "@/types/app.types";
/** 최근 N회 반복 occurrence 날짜 (KST 자정 기준, 오늘 포함 가능) */
export function getLastOccurrences(
  task: Pick<
    TaskRow,
    "deadline" | "is_recurring" | "recurrence_type" | "recurrence_days" | "recurrence_date"
  >,
  count = 3,
  reference: Date = new Date(),
): Date[] {
  if (!task.is_recurring || !task.recurrence_type) return [];

  const today = toKstDate(reference);
  const results: Date[] = [];
  const cursor = new Date(today);

  for (let i = 0; i < 90 && results.length < count; i++) {
    if (matchesRecurrence(task, cursor)) {
      results.push(new Date(cursor));
    }
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  return results.sort((a, b) => a.getTime() - b.getTime());
}

export function matchesRecurrence(
  task: Pick<TaskRow, "recurrence_type" | "recurrence_days" | "recurrence_date" | "deadline">,
  day: Date,
): boolean {
  switch (task.recurrence_type) {
    case "daily":
      return true;
    case "weekly": {
      const jsDay = day.getUTCDay();
      const days = task.recurrence_days ?? [];
      return days.length === 0 ? true : days.includes(jsDay);
    }
    case "monthly": {
      const target = task.recurrence_date ?? new Date(task.deadline).getUTCDate();
      return day.getUTCDate() === target;
    }
    default:
      return false;
  }
}

export function taskOccursOnDay(
  task: Pick<
    TaskRow,
    | "deadline"
    | "is_recurring"
    | "recurrence_type"
    | "recurrence_days"
    | "recurrence_date"
    | "is_completed"
  >,
  day: Date,
): boolean {
  const dayKst = toKstDate(day);

  if (task.is_recurring && task.recurrence_type && !task.is_completed) {
    const deadlineDay = toKstDate(new Date(task.deadline));
    if (
      dayKst.getTime() >= deadlineDay.getTime() &&
      matchesRecurrence(task, dayKst)
    ) {
      return true;
    }
  }

  return isSameKstDay(toKstDate(new Date(task.deadline)), dayKst);
}

/** 캘린더 표시용: 기간 내 deadline 할 일 + 기간에 occurrence가 있는 반복 할 일 병합 */
export function mergeTasksForCalendarRange(
  rangeTasks: TaskRow[],
  recurringTasks: TaskRow[],
  rangeStart: Date,
  rangeEnd: Date,
): TaskRow[] {
  const byId = new Map(rangeTasks.map((task) => [task.id, task]));
  const startDay = toKstDate(rangeStart);
  const endDay = toKstDate(new Date(rangeEnd.getTime() - 1));

  for (const task of recurringTasks) {
    if (byId.has(task.id)) continue;

    const cursor = new Date(startDay);
    let matchesRange = false;
    while (cursor.getTime() <= endDay.getTime()) {
      if (taskOccursOnDay(task, cursor)) {
        matchesRange = true;
        break;
      }
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }

    if (matchesRange) {
      byId.set(task.id, task);
    }
  }

  return Array.from(byId.values()).sort((a, b) => a.deadline.localeCompare(b.deadline));
}

/** 최근 3회 중 2회 이상 미완료 → 경고 (Option B: deadline 이전 occurrence도 미완료로 간주) */
export function shouldShowRecurringWarning(
  task: Pick<
    TaskRow,
    "id" | "is_recurring" | "is_completed" | "deadline" | "recurrence_type" | "recurrence_days" | "recurrence_date" | "completed_at"
  >,
  reference: Date = new Date(),
): boolean {
  if (!task.is_recurring || task.is_completed) return false;

  const deadlineDay = toKstDate(new Date(task.deadline));
  const now = toKstDate(reference);
  if (deadlineDay.getTime() > now.getTime()) return false;

  const lastThree = getLastOccurrences(task, 3, reference);
  if (lastThree.length < 3) return false;

  let uncompleted = 0;
  for (const occ of lastThree) {
    if (occ.getTime() >= deadlineDay.getTime()) {
      uncompleted += 1;
    }
  }

  return uncompleted >= 2;
}
