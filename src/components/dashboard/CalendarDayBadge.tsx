"use client";

import {
  calendarDayToneClassName,
  type CalendarDayTone,
} from "@/lib/date/calendar-day-tone";

interface CalendarDayBadgeProps {
  day: number;
  isSelected: boolean;
  isToday: boolean;
  /** PC 월간 달력: 오늘은 진한 원형 유지 */
  todayFilled?: boolean;
  size?: "sm" | "md";
  tone?: CalendarDayTone;
}

export function CalendarDayBadge({
  day,
  isSelected,
  isToday,
  todayFilled = false,
  size = "md",
  tone = "default",
}: CalendarDayBadgeProps) {
  const sizeClass = size === "sm" ? "size-8" : "size-9";
  const toneClass = calendarDayToneClassName(tone);

  if (isSelected) {
    return (
      <span
        className={`flex ${sizeClass} items-center justify-center rounded-full text-sm font-semibold tabular-nums`}
        style={{
          backgroundColor: "var(--theme-main, #3b82f6)",
          color: "var(--theme-main-foreground, #ffffff)",
        }}
      >
        {day}
      </span>
    );
  }

  if (isToday && todayFilled && tone === "default") {
    return (
      <span
        className={`flex ${sizeClass} items-center justify-center rounded-full text-sm font-bold tabular-nums`}
        style={{
          backgroundColor: "var(--theme-surface-today-filled-bg)",
          color: "var(--theme-surface-today-filled-text)",
        }}
      >
        {day}
      </span>
    );
  }

  if (isToday) {
    return (
      <span
        className={`${toneClass} flex ${sizeClass} items-center justify-center rounded-full text-sm font-bold tabular-nums ${
          todayFilled ? "" : "border"
        }`}
        style={todayFilled ? undefined : { borderColor: "var(--theme-main, #3b82f6)" }}
      >
        {day}
      </span>
    );
  }

  return (
    <span
      className={`${toneClass} flex ${sizeClass} items-center justify-center rounded-full text-sm tabular-nums`}
    >
      {day}
    </span>
  );
}
