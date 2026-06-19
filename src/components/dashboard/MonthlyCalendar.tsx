"use client";

import { CalendarDayBadge } from "@/components/dashboard/CalendarDayBadge";
import { CalendarMonthHeader } from "@/components/dashboard/CalendarMonthHeader";
import { CalendarTodayResetButton } from "@/components/dashboard/CalendarTodayResetButton";
import {
  getCalendarDayTone,
  weekdayHeaderClassName,
} from "@/lib/date/calendar-day-tone";
import {
  buildMonthGrid,
  isSameKstDay,
  toKstDate,
  WEEKDAYS_KO,
} from "@/lib/date/calendar";
import { taskOccursOnDay } from "@/lib/tasks/recurrence";
import type { ScheduleWithGroup, TaskWithGroup } from "@/types/app.types";

interface MonthlyCalendarProps {
  year: number;
  month: number;
  today: Date;
  schedules: ScheduleWithGroup[];
  tasks: TaskWithGroup[];
  selectedDay?: Date;
  onSelectDay?: (day: Date) => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onResetToday: () => void;
  monthLoading?: boolean;
}

export function MonthlyCalendar({
  year,
  month,
  today,
  schedules,
  tasks,
  selectedDay,
  onSelectDay,
  onPrevMonth,
  onNextMonth,
  onResetToday,
  monthLoading = false,
}: MonthlyCalendarProps) {
  const cells = buildMonthGrid(year, month);
  const interactive = Boolean(onSelectDay);

  function dotsForDay(day: Date) {
    const scheduleDots = schedules
      .filter((s) => isSameKstDay(toKstDate(new Date(s.start_time)), day))
      .map((s) => s.groups?.color_code ?? "#a1a1aa")
      .slice(0, 3);

    const hasTask = tasks.some((t) => taskOccursOnDay(t, day));

    return { scheduleDots, hasTask };
  }

  function renderDayCell(cell: { date: Date; day: number }) {
    const isToday = isSameKstDay(cell.date, today);
    const isSelected = selectedDay
      ? isSameKstDay(cell.date, selectedDay)
      : false;
    const dayTone = getCalendarDayTone(cell.date);
    const { scheduleDots, hasTask } = dotsForDay(cell.date);

    const dayContent = (
      <>
        <CalendarDayBadge
          day={cell.day}
          isSelected={isSelected}
          isToday={isToday}
          todayFilled
          size="sm"
          tone={dayTone}
        />
        <div className="mt-0.5 flex h-2 items-center justify-center gap-0.5">
          {scheduleDots.map((color, j) => (
            <span
              key={j}
              className="size-1 rounded-full"
              style={{ backgroundColor: isSelected || isToday ? undefined : color }}
            />
          ))}
          {hasTask && (
            <span
              className={`size-1 rounded-full ${
                isSelected || isToday ? "bg-[var(--theme-surface-handle)]" : "bg-zinc-400"
              }`}
            />
          )}
        </div>
      </>
    );

    if (interactive) {
      return (
        <button
          key={cell.date.toISOString()}
          type="button"
          onClick={() => onSelectDay!(cell.date)}
          className="theme-surface-hover flex aspect-square flex-col items-center justify-center rounded-lg"
        >
          {dayContent}
        </button>
      );
    }

    return (
      <div
        key={cell.date.toISOString()}
        className="flex aspect-square flex-col items-center justify-center rounded-lg"
      >
        {dayContent}
      </div>
    );
  }

  return (
    <section className="theme-surface relative rounded-2xl border p-5 shadow-sm">
      <CalendarTodayResetButton
        year={year}
        month={month}
        today={today}
        selectedDay={selectedDay}
        onResetToday={onResetToday}
        className="absolute right-4 top-4"
      />
      <CalendarMonthHeader
        year={year}
        month={month}
        today={today}
        selectedDay={selectedDay}
        onPrev={onPrevMonth}
        onNext={onNextMonth}
        size="lg"
        loading={monthLoading}
      />

      <div className="mt-4 grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS_KO.map((d, index) => (
          <div
            key={d}
            className={`${weekdayHeaderClassName(index)} py-1 text-[10px] font-medium`}
          >
            {d}
          </div>
        ))}
        {cells.map((cell, i) => {
          if (!cell.date) {
            return <div key={`empty-${i}`} className="aspect-square" />;
          }
          return renderDayCell(cell as { date: Date; day: number });
        })}
      </div>
    </section>
  );
}
