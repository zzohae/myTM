"use client";

import { ChevronLeftIcon } from "@/components/icons/ChevronLeftIcon";
import { ChevronRightIcon } from "@/components/icons/ChevronRightIcon";
import { CalendarTodayResetButton } from "@/components/dashboard/CalendarTodayResetButton";
import { formatMonthYear } from "@/lib/date/calendar";

interface CalendarMonthHeaderProps {
  year: number;
  month: number;
  today: Date;
  selectedDay?: Date;
  onPrev: () => void;
  onNext: () => void;
  onResetToday?: () => void;
  size?: "sm" | "lg";
  loading?: boolean;
}

export function CalendarMonthHeader({
  year,
  month,
  today,
  selectedDay,
  onPrev,
  onNext,
  onResetToday,
  size = "sm",
  loading = false,
}: CalendarMonthHeaderProps) {
  const label = formatMonthYear(new Date(Date.UTC(year, month, 1)));
  const labelClass =
    size === "lg"
      ? "theme-surface-text text-lg font-semibold"
      : "theme-surface-text text-sm font-semibold";

  const showReset = Boolean(onResetToday);

  return (
    <div className={`relative ${showReset ? "pr-9" : ""}`}>
      {showReset && onResetToday && (
        <CalendarTodayResetButton
          year={year}
          month={month}
          today={today}
          selectedDay={selectedDay}
          onResetToday={onResetToday}
          className="absolute right-0 top-0"
        />
      )}

      <div
        className={`flex justify-center transition-opacity ${
          loading ? "opacity-50" : "opacity-100"
        }`}
      >
        <div className="inline-flex items-center">
          <button
            type="button"
            onClick={onPrev}
            aria-label="이전 달"
            className="theme-surface-hover theme-surface-text-muted flex size-8 shrink-0 items-center justify-center rounded-full"
          >
            <ChevronLeftIcon className="size-5" />
          </button>

          <p className={`${labelClass} px-0.5`}>{label}</p>

          <button
            type="button"
            onClick={onNext}
            aria-label="다음 달"
            className="theme-surface-hover theme-surface-text-muted flex size-8 shrink-0 items-center justify-center rounded-full"
          >
            <ChevronRightIcon className="size-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
