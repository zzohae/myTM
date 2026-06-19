import { isKoreanPublicHoliday } from "@/lib/date/korean-holidays";

export type CalendarDayTone = "default" | "sunday" | "saturday" | "holiday";

export function getCalendarDayTone(date: Date): CalendarDayTone {
  if (isKoreanPublicHoliday(date)) return "holiday";

  const weekday = date.getUTCDay();
  if (weekday === 0) return "sunday";
  if (weekday === 6) return "saturday";
  return "default";
}

export function calendarDayToneClassName(tone: CalendarDayTone): string {
  if (tone === "saturday") return "calendar-day-saturday";
  if (tone === "sunday" || tone === "holiday") return "calendar-day-holiday";
  return "theme-surface-text";
}

/** WEEKDAYS_KO index: 0=일, 6=토 */
export function weekdayHeaderClassName(index: number): string {
  if (index === 0) return "calendar-day-holiday";
  if (index === 6) return "calendar-day-saturday";
  return "theme-surface-text-subtle";
}
