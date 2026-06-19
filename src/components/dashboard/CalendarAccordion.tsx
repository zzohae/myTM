"use client";

import { CalendarDayBadge } from "@/components/dashboard/CalendarDayBadge";
import { CalendarMonthHeader } from "@/components/dashboard/CalendarMonthHeader";
import {
  AccordionHandle,
  AccordionSwapBody,
} from "@/components/ui/AccordionSwapBody";
import {
  calendarDayToneClassName,
  getCalendarDayTone,
  weekdayHeaderClassName,
} from "@/lib/date/calendar-day-tone";
import {
  buildMonthGrid,
  formatWeekdayShort,
  isSameKstDay,
  toKstDate,
  WEEKDAYS_KO,
} from "@/lib/date/calendar";
import { taskOccursOnDay } from "@/lib/tasks/recurrence";
import type { ScheduleWithGroup, TaskWithGroup } from "@/types/app.types";

interface CalendarAccordionProps {
  year: number;
  month: number;
  today: Date;
  weekDays: Date[];
  selectedDay: Date;
  onSelectDay: (day: Date) => void;
  expanded: boolean;
  onToggle: () => void;
  onPrevMonth: () => void;
  onNextMonth: () => void;
  onResetToday: () => void;
  monthLoading?: boolean;
  schedules: ScheduleWithGroup[];
  tasks: TaskWithGroup[];
}

const WEEKDAYS = WEEKDAYS_KO;

function dotsForDay(
  day: Date,
  schedules: ScheduleWithGroup[],
  tasks: TaskWithGroup[],
) {
  const scheduleDots = schedules
    .filter((s) => isSameKstDay(toKstDate(new Date(s.start_time)), day))
    .map((s) => s.groups?.color_code ?? "#a1a1aa")
    .slice(0, 3);
  const hasTask = tasks.some((t) => taskOccursOnDay(t, day));
  return { scheduleDots, hasTask };
}

export function CalendarAccordion({
  year,
  month,
  today,
  weekDays,
  selectedDay,
  onSelectDay,
  expanded,
  onToggle,
  onPrevMonth,
  onNextMonth,
  onResetToday,
  monthLoading = false,
  schedules,
  tasks,
}: CalendarAccordionProps) {
  const cells = buildMonthGrid(year, month);

  const weekView = (
    <div className="mt-3 grid grid-cols-7 gap-1">
      {weekDays.map((day) => {
        const isToday = isSameKstDay(day, today);
        const isSelected = isSameKstDay(day, selectedDay);
        const { scheduleDots, hasTask } = dotsForDay(day, schedules, tasks);
        const dayTone = getCalendarDayTone(day);

        return (
          <button
            key={day.toISOString()}
            type="button"
            onClick={() => onSelectDay(day)}
            className="flex flex-col items-center py-1"
          >
            <span
              className={`${calendarDayToneClassName(dayTone)} text-[10px] font-medium`}
            >
              {formatWeekdayShort(day)}
            </span>
            <div className="mt-1">
              <CalendarDayBadge
                day={day.getUTCDate()}
                isSelected={isSelected}
                isToday={isToday}
                tone={dayTone}
              />
            </div>
            <div className="mt-1 flex h-2 items-center gap-0.5">
              {scheduleDots.map((color, j) => (
                <span
                  key={j}
                  className="size-1 rounded-full"
                  style={{ backgroundColor: color }}
                />
              ))}
              {hasTask && (
                <span className="theme-surface-text-subtle size-1 rounded-full bg-current" />
              )}
            </div>
          </button>
        );
      })}
    </div>
  );

  const monthView = (
    <div className="mt-3 grid grid-cols-7 gap-1 text-center">
      {WEEKDAYS.map((d, index) => (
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

        const isToday = isSameKstDay(cell.date, today);
        const isSelected = isSameKstDay(cell.date, selectedDay);
        const { scheduleDots, hasTask } = dotsForDay(cell.date, schedules, tasks);
        const dayTone = getCalendarDayTone(cell.date);

        return (
          <button
            key={cell.date.toISOString()}
            type="button"
            onClick={() => onSelectDay(cell.date!)}
            className="flex aspect-square flex-col items-center justify-center rounded-full"
          >
            <CalendarDayBadge
              day={cell.day!}
              isSelected={isSelected}
              isToday={isToday}
              size="sm"
              tone={dayTone}
            />
            <div className="mt-0.5 flex h-2 items-center gap-0.5">
              {scheduleDots.map((color, j) => (
                <span
                  key={j}
                  className="size-1 rounded-full"
                  style={{ backgroundColor: color }}
                />
              ))}
              {hasTask && (
                <span className="theme-surface-text-subtle size-1 rounded-full bg-current" />
              )}
            </div>
          </button>
        );
      })}
    </div>
  );

  return (
    <section className="theme-surface overflow-hidden rounded-2xl border shadow-sm">
      <div className="px-4 pt-4">
        <CalendarMonthHeader
          year={year}
          month={month}
          today={today}
          selectedDay={selectedDay}
          onPrev={onPrevMonth}
          onNext={onNextMonth}
          onResetToday={onResetToday}
          loading={monthLoading}
        />

        <AccordionSwapBody
          expanded={expanded}
          collapsed={weekView}
          expandedContent={monthView}
        />
      </div>

      <AccordionHandle
        expanded={expanded}
        onToggle={onToggle}
        labelExpanded="주간 보기로 접기"
        labelCollapsed="월간 달력 펼치기"
      />
    </section>
  );
}
