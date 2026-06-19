import { toKstDate } from "@/lib/date/calendar";
import type { RecurrenceType } from "@/types/app.types";

export interface TaskRecurrencePayload {
  is_recurring: boolean;
  recurrence_type: RecurrenceType | null;
  recurrence_days: number[] | null;
  recurrence_date: number | null;
}

export const WEEKDAY_LABELS = ["일", "월", "화", "수", "목", "금", "토"] as const;

export function weekdayFromDeadline(deadlineIso: string): number {
  return toKstDate(new Date(deadlineIso)).getUTCDay();
}

export function monthDayFromDeadline(deadlineIso: string): number {
  return toKstDate(new Date(deadlineIso)).getUTCDate();
}

export function buildRecurrencePayload(input: {
  isRecurring: boolean;
  recurrenceType: RecurrenceType;
  recurrenceWeekdays: number[];
  recurrenceMonthDay: number;
}): TaskRecurrencePayload {
  if (!input.isRecurring) {
    return {
      is_recurring: false,
      recurrence_type: null,
      recurrence_days: null,
      recurrence_date: null,
    };
  }

  switch (input.recurrenceType) {
    case "daily":
      return {
        is_recurring: true,
        recurrence_type: "daily",
        recurrence_days: null,
        recurrence_date: null,
      };
    case "weekly":
      return {
        is_recurring: true,
        recurrence_type: "weekly",
        recurrence_days: [...input.recurrenceWeekdays].sort((a, b) => a - b),
        recurrence_date: null,
      };
    case "monthly":
      return {
        is_recurring: true,
        recurrence_type: "monthly",
        recurrence_days: null,
        recurrence_date: input.recurrenceMonthDay,
      };
  }
}

export function validateRecurrencePayload(
  payload: TaskRecurrencePayload,
): string | null {
  if (!payload.is_recurring) {
    return null;
  }

  if (!payload.recurrence_type) {
    return "반복 유형을 선택해 주세요.";
  }

  if (payload.recurrence_type === "weekly") {
    if (!payload.recurrence_days?.length) {
      return "반복할 요일을 하나 이상 선택해 주세요.";
    }
    if (payload.recurrence_days.some((day) => day < 0 || day > 6)) {
      return "요일 값이 올바르지 않습니다.";
    }
  }

  if (payload.recurrence_type === "monthly") {
    if (
      payload.recurrence_date == null ||
      payload.recurrence_date < 1 ||
      payload.recurrence_date > 31
    ) {
      return "매월 반복 일자는 1~31 사이여야 합니다.";
    }
  }

  return null;
}

export function parseRecurrenceFromBody(
  body: {
    is_recurring?: boolean;
    recurrence_type?: string;
    recurrence_days?: number[];
    recurrence_date?: number | null;
  },
  deadlineIso: string,
): TaskRecurrencePayload {
  if (!body.is_recurring) {
    return buildRecurrencePayload({
      isRecurring: false,
      recurrenceType: "daily",
      recurrenceWeekdays: [],
      recurrenceMonthDay: monthDayFromDeadline(deadlineIso),
    });
  }

  const recurrenceType = body.recurrence_type;
  if (
    recurrenceType !== "daily" &&
    recurrenceType !== "weekly" &&
    recurrenceType !== "monthly"
  ) {
    throw new Error("invalid recurrence_type");
  }

  return buildRecurrencePayload({
    isRecurring: true,
    recurrenceType,
    recurrenceWeekdays:
      recurrenceType === "weekly"
        ? (body.recurrence_days ?? [weekdayFromDeadline(deadlineIso)])
        : [],
    recurrenceMonthDay:
      recurrenceType === "monthly"
        ? (body.recurrence_date ?? monthDayFromDeadline(deadlineIso))
        : monthDayFromDeadline(deadlineIso),
  });
}
