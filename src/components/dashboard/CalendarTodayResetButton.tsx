"use client";

import { ResetIcon } from "@/components/icons/ResetIcon";
import { isSameKstDay } from "@/lib/date/calendar";

interface CalendarTodayResetButtonProps {
  year: number;
  month: number;
  today: Date;
  selectedDay?: Date;
  onResetToday: () => void;
  className?: string;
}

export function shouldShowCalendarTodayReset({
  year,
  month,
  today,
  selectedDay,
}: Pick<CalendarTodayResetButtonProps, "year" | "month" | "today" | "selectedDay">) {
  const isViewingTodayMonth =
    year === today.getUTCFullYear() && month === today.getUTCMonth();
  const isSelectedToday = selectedDay
    ? isSameKstDay(selectedDay, today)
    : isViewingTodayMonth;
  return !isViewingTodayMonth || !isSelectedToday;
}

export function CalendarTodayResetButton({
  year,
  month,
  today,
  selectedDay,
  onResetToday,
  className = "",
}: CalendarTodayResetButtonProps) {
  if (!shouldShowCalendarTodayReset({ year, month, today, selectedDay })) {
    return null;
  }

  return (
    <button
      type="button"
      onClick={onResetToday}
      aria-label="오늘로 이동"
      className={`theme-surface-hover theme-surface-text-muted flex size-8 items-center justify-center rounded-full ${className}`.trim()}
    >
      <ResetIcon className="size-4" />
    </button>
  );
}
