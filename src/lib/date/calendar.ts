import { getDayRange } from "@/lib/date/day-range";

const KST_OFFSET_MS = 9 * 60 * 60 * 1000;

export function toKstDate(date: Date = new Date()) {
  const kst = new Date(date.getTime() + KST_OFFSET_MS);
  return new Date(Date.UTC(kst.getUTCFullYear(), kst.getUTCMonth(), kst.getUTCDate()));
}

export function kstToUtcRange(dayKst: Date) {
  const dayStart = new Date(dayKst.getTime() - KST_OFFSET_MS);
  const dayEnd = new Date(dayStart.getTime() + 24 * 60 * 60 * 1000);
  return { dayStart, dayEnd };
}

export const WEEKDAYS_KO = ["일", "월", "화", "수", "목", "금", "토"] as const;

/** 일요일 시작 주간 범위 (KST) */
export function getWeekRange(date: Date = new Date()) {
  const today = toKstDate(date);
  const day = today.getUTCDay();

  const sunday = new Date(today);
  sunday.setUTCDate(today.getUTCDate() - day);

  const saturday = new Date(sunday);
  saturday.setUTCDate(sunday.getUTCDate() + 6);

  const { dayStart: weekStart } = kstToUtcRange(sunday);
  const { dayEnd: weekEnd } = kstToUtcRange(
    new Date(Date.UTC(saturday.getUTCFullYear(), saturday.getUTCMonth(), saturday.getUTCDate() + 1)),
  );

  const days: Date[] = [];
  for (let i = 0; i < 7; i++) {
    const d = new Date(sunday);
    d.setUTCDate(sunday.getUTCDate() + i);
    days.push(d);
  }

  return { weekStart, weekEnd, days, sunday, saturday };
}

export function getMonthRangeFor(year: number, month: number) {
  const firstDay = new Date(Date.UTC(year, month, 1));
  const lastDay = new Date(Date.UTC(year, month + 1, 0));

  const { dayStart: monthStart } = kstToUtcRange(firstDay);
  const { dayEnd: monthEnd } = kstToUtcRange(
    new Date(Date.UTC(year, month + 1, 1)),
  );

  return { monthStart, monthEnd, year, month, firstDay, lastDay };
}

export function getMonthRange(date: Date = new Date()) {
  const today = toKstDate(date);
  const year = today.getUTCFullYear();
  const month = today.getUTCMonth();

  return { ...getMonthRangeFor(year, month), today };
}

export function shiftMonth(year: number, month: number, delta: number) {
  const shifted = new Date(Date.UTC(year, month + delta, 1));
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth(),
  };
}

export function alignDayToMonth(day: Date, year: number, month: number) {
  const lastDate = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const targetDay = Math.min(day.getUTCDate(), lastDate);
  return new Date(Date.UTC(year, month, targetDay));
}

/** 7열 × 5~6행 달력 그리드 (앞뒤 빈 칸 포함) */
export function buildMonthGrid(year: number, month: number) {
  const firstDay = new Date(Date.UTC(year, month, 1));
  const lastDate = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const startPad = firstDay.getUTCDay(); // 일=0 시작

  const cells: Array<{ date: Date | null; day: number | null }> = [];

  for (let i = 0; i < startPad; i++) {
    cells.push({ date: null, day: null });
  }

  for (let d = 1; d <= lastDate; d++) {
    cells.push({
      date: new Date(Date.UTC(year, month, d)),
      day: d,
    });
  }

  while (cells.length % 7 !== 0) {
    cells.push({ date: null, day: null });
  }

  while (cells.length < 35) {
    cells.push({ date: null, day: null });
  }

  return cells.slice(0, 35);
}

export function isSameKstDay(a: Date, b: Date) {
  return (
    a.getUTCFullYear() === b.getUTCFullYear() &&
    a.getUTCMonth() === b.getUTCMonth() &&
    a.getUTCDate() === b.getUTCDate()
  );
}

export function formatKstDateKey(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function formatWeekdayShort(date: Date) {
  return date.toLocaleDateString("ko-KR", { weekday: "short", timeZone: "UTC" });
}

export function formatMonthYear(date: Date) {
  return date.toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    timeZone: "UTC",
  });
}

export function formatDayLabel(date: Date) {
  return date.toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
    timeZone: "UTC",
  });
}

export { getDayRange };
