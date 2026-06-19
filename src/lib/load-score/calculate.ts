import { formatKstDateKey, toKstDate } from "@/lib/date/calendar";
import { matchesRecurrence } from "@/lib/tasks/recurrence";
import type { ScheduleWithGroup, TaskWithGroup } from "@/types/app.types";

export const LOAD_SCORE_SCHEDULE_WEIGHT = 2;
export const LOAD_SCORE_TASK_WEIGHT = 1;
export const LOAD_SCORE_RECURRING_INCOMPLETE_WEIGHT = 3;
export const OVERLOAD_THRESHOLD = 8;
export const OVERLOAD_STREAK_DAYS = 3;

export interface DayLoadEntry {
  day: Date;
  score: number;
  scheduleCount: number;
  taskCount: number;
  recurringIncompleteCount: number;
}

export function calculateDayLoadScore(
  scheduleCount: number,
  taskCount: number,
  recurringIncompleteCount: number,
): number {
  return (
    scheduleCount * LOAD_SCORE_SCHEDULE_WEIGHT +
    taskCount * LOAD_SCORE_TASK_WEIGHT +
    recurringIncompleteCount * LOAD_SCORE_RECURRING_INCOMPLETE_WEIGHT
  );
}

export function isOverloadScore(score: number): boolean {
  return score >= OVERLOAD_THRESHOLD;
}

function isTaskOnDay(task: TaskWithGroup, dayKst: Date): boolean {
  return formatKstDateKey(toKstDate(new Date(task.deadline))) === formatKstDateKey(dayKst);
}

function isScheduleOnDay(schedule: ScheduleWithGroup, dayKst: Date): boolean {
  return (
    formatKstDateKey(toKstDate(new Date(schedule.start_time))) === formatKstDateKey(dayKst)
  );
}

export function isRecurringIncompleteOnDay(task: TaskWithGroup, dayKst: Date): boolean {
  if (!task.is_recurring || task.is_completed || !task.recurrence_type) {
    return false;
  }

  const day = toKstDate(dayKst);
  const deadlineDay = toKstDate(new Date(task.deadline));
  if (day.getTime() < deadlineDay.getTime()) {
    return false;
  }

  return matchesRecurrence(task, day);
}

export function computeDayLoadEntry(
  dayKst: Date,
  schedules: ScheduleWithGroup[],
  tasks: TaskWithGroup[],
  recurringIncompleteTasks: TaskWithGroup[],
): DayLoadEntry {
  const scheduleCount = schedules.filter((schedule) =>
    isScheduleOnDay(schedule, dayKst),
  ).length;
  const taskCount = tasks.filter((task) => isTaskOnDay(task, dayKst)).length;
  const recurringIncompleteCount = recurringIncompleteTasks.filter((task) =>
    isRecurringIncompleteOnDay(task, dayKst),
  ).length;

  return {
    day: toKstDate(dayKst),
    scheduleCount,
    taskCount,
    recurringIncompleteCount,
    score: calculateDayLoadScore(scheduleCount, taskCount, recurringIncompleteCount),
  };
}

export function buildDayLoadEntries(
  daysKst: Date[],
  schedules: ScheduleWithGroup[],
  tasks: TaskWithGroup[],
  recurringIncompleteTasks: TaskWithGroup[],
): DayLoadEntry[] {
  return daysKst.map((day) =>
    computeDayLoadEntry(day, schedules, tasks, recurringIncompleteTasks),
  );
}

function isNextKstDay(previous: Date, next: Date): boolean {
  const expected = new Date(previous);
  expected.setUTCDate(expected.getUTCDate() + 1);
  return formatKstDateKey(expected) === formatKstDateKey(next);
}

/** 연속된 3일 모두 과부하(8점 이상)인 구간이 있는지 판별 */
export function hasThreeConsecutiveOverloadDays(
  entries: readonly DayLoadEntry[],
): boolean {
  if (entries.length < OVERLOAD_STREAK_DAYS) {
    return false;
  }

  const uniqueByKey = new Map<string, DayLoadEntry>();
  for (const entry of entries) {
    uniqueByKey.set(formatKstDateKey(entry.day), entry);
  }

  const sortedDays = [...uniqueByKey.values()]
    .map((entry) => entry.day)
    .sort((a, b) => a.getTime() - b.getTime());

  for (let index = 0; index <= sortedDays.length - OVERLOAD_STREAK_DAYS; index++) {
    const window = sortedDays.slice(index, index + OVERLOAD_STREAK_DAYS);
    const isConsecutive = window.every((day, offset) => {
      if (offset === 0) return true;
      return isNextKstDay(window[offset - 1], day);
    });

    if (!isConsecutive) continue;

    const allOverloaded = window.every((day) => {
      const entry = uniqueByKey.get(formatKstDateKey(day));
      return entry ? isOverloadScore(entry.score) : false;
    });

    if (allOverloaded) {
      return true;
    }
  }

  return false;
}

export function shouldShowOverloadRestAlert(
  entries: readonly DayLoadEntry[],
  todayKst: Date = toKstDate(),
): boolean {
  const scoresByDay = new Map(
    entries.map((entry) => [formatKstDateKey(entry.day), entry.score] as const),
  );

  for (let offset = OVERLOAD_STREAK_DAYS - 1; offset >= 0; offset--) {
    const day = new Date(todayKst);
    day.setUTCDate(day.getUTCDate() - offset);
    const score = scoresByDay.get(formatKstDateKey(day)) ?? 0;
    if (!isOverloadScore(score)) {
      return false;
    }
  }

  return true;
}
