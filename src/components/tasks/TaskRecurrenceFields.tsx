"use client";

import {
  monthDayFromDeadline,
  WEEKDAY_LABELS,
  weekdayFromDeadline,
} from "@/lib/tasks/recurrence-input";
import type { RecurrenceType } from "@/types/app.types";

const fieldClassName =
  "add-modal-field mt-1 box-border w-full min-w-0 max-w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-400";

interface TaskRecurrenceFieldsProps {
  deadline: string;
  isRecurring: boolean;
  onRecurringChange: (value: boolean) => void;
  recurrenceType: RecurrenceType;
  onRecurrenceTypeChange: (value: RecurrenceType) => void;
  recurrenceWeekdays: number[];
  onRecurrenceWeekdaysChange: (days: number[]) => void;
  recurrenceMonthDay: number;
  onRecurrenceMonthDayChange: (day: number) => void;
}

export function TaskRecurrenceFields({
  deadline,
  isRecurring,
  onRecurringChange,
  recurrenceType,
  onRecurrenceTypeChange,
  recurrenceWeekdays,
  onRecurrenceWeekdaysChange,
  recurrenceMonthDay,
  onRecurrenceMonthDayChange,
}: TaskRecurrenceFieldsProps) {
  function toggleWeekday(day: number) {
    if (recurrenceWeekdays.includes(day)) {
      onRecurrenceWeekdaysChange(recurrenceWeekdays.filter((value) => value !== day));
      return;
    }
    onRecurrenceWeekdaysChange([...recurrenceWeekdays, day].sort((a, b) => a - b));
  }

  function handleTypeChange(type: RecurrenceType) {
    onRecurrenceTypeChange(type);
    if (type === "weekly" && recurrenceWeekdays.length === 0) {
      onRecurrenceWeekdaysChange([weekdayFromDeadline(toIsoFromLocalInput(deadline))]);
    }
    if (type === "monthly") {
      onRecurrenceMonthDayChange(monthDayFromDeadline(toIsoFromLocalInput(deadline)));
    }
  }

  return (
    <div className="rounded-xl border border-zinc-200 bg-zinc-50/80 p-3">
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={isRecurring}
          onChange={(e) => onRecurringChange(e.target.checked)}
          className="size-4 accent-zinc-700"
        />
        <span className="text-sm font-medium text-zinc-700">반복</span>
      </label>

      {isRecurring && (
        <div className="mt-3 space-y-3">
          <div className="flex flex-wrap gap-2">
            {(
              [
                { value: "daily", label: "매일" },
                { value: "weekly", label: "요일" },
                { value: "monthly", label: "매월" },
              ] as const
            ).map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => handleTypeChange(option.value)}
                className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                  recurrenceType === option.value
                    ? "bg-zinc-900 text-white"
                    : "bg-white text-zinc-600 ring-1 ring-zinc-200 hover:bg-zinc-100"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>

          {recurrenceType === "weekly" && (
            <div>
              <span className="text-xs font-medium text-zinc-500">반복 요일</span>
              <div className="mt-1.5 flex flex-wrap gap-1.5">
                {WEEKDAY_LABELS.map((label, day) => {
                  const selected = recurrenceWeekdays.includes(day);
                  return (
                    <button
                      key={label}
                      type="button"
                      onClick={() => toggleWeekday(day)}
                      className={`size-8 rounded-full text-xs font-semibold ${
                        selected
                          ? "bg-zinc-900 text-white"
                          : "bg-white text-zinc-600 ring-1 ring-zinc-200 hover:bg-zinc-100"
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {recurrenceType === "monthly" && (
            <label className="block">
              <span className="text-xs font-medium text-zinc-500">매월 반복 일</span>
              <input
                type="number"
                min={1}
                max={31}
                value={recurrenceMonthDay}
                onChange={(e) =>
                  onRecurrenceMonthDayChange(
                    Math.min(31, Math.max(1, Number(e.target.value) || 1)),
                  )
                }
                className={fieldClassName}
              />
            </label>
          )}
        </div>
      )}
    </div>
  );
}

function toIsoFromLocalInput(value: string) {
  return new Date(value).toISOString();
}

export function isRecurrenceFormValid(
  isRecurring: boolean,
  recurrenceType: RecurrenceType,
  recurrenceWeekdays: number[],
): boolean {
  if (!isRecurring) return true;
  if (recurrenceType === "weekly") {
    return recurrenceWeekdays.length > 0;
  }
  return true;
}

export function defaultRecurrenceWeekdays(deadline: string): number[] {
  return [weekdayFromDeadline(toIsoFromLocalInput(deadline))];
}

export function defaultRecurrenceMonthDay(deadline: string): number {
  return monthDayFromDeadline(toIsoFromLocalInput(deadline));
}
