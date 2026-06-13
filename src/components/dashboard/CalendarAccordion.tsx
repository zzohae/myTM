"use client";

import {
  buildMonthGrid,
  formatMonthYear,
  formatWeekdayShort,
  isSameKstDay,
  toKstDate,
  WEEKDAYS_KO,
} from "@/lib/date/calendar";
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
  const hasTask = tasks.some((t) =>
    isSameKstDay(toKstDate(new Date(t.deadline)), day),
  );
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
  schedules,
  tasks,
}: CalendarAccordionProps) {
  const monthLabel = formatMonthYear(new Date(Date.UTC(year, month, 1)));
  const cells = buildMonthGrid(year, month);

  return (
    <section className="overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-sm">
      <div className="px-4 pt-4">
        <p className="text-center text-sm font-semibold text-zinc-800">{monthLabel}</p>

        {expanded ? (
          <div className="mt-3 grid grid-cols-7 gap-1 text-center">
            {WEEKDAYS.map((d) => (
              <div key={d} className="py-1 text-[10px] font-medium text-zinc-400">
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

              return (
                <button
                  key={cell.date.toISOString()}
                  type="button"
                  onClick={() => onSelectDay(cell.date!)}
                  className="flex aspect-square flex-col items-center justify-center rounded-full"
                >
                  <span
                    className={`flex size-8 items-center justify-center rounded-full text-sm tabular-nums ${
                      isSelected
                        ? "bg-blue-500 font-semibold text-white"
                        : isToday
                          ? "font-semibold text-blue-500"
                          : "text-zinc-700"
                    }`}
                  >
                    {cell.day}
                  </span>
                  <div className="mt-0.5 flex h-2 items-center gap-0.5">
                    {scheduleDots.map((color, j) => (
                      <span
                        key={j}
                        className="size-1 rounded-full"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                    {hasTask && <span className="size-1 rounded-full bg-zinc-400" />}
                  </div>
                </button>
              );
            })}
          </div>
        ) : (
          <div className="mt-3 grid grid-cols-7 gap-1">
            {weekDays.map((day) => {
              const isToday = isSameKstDay(day, today);
              const isSelected = isSameKstDay(day, selectedDay);
              const { scheduleDots, hasTask } = dotsForDay(day, schedules, tasks);

              return (
                <button
                  key={day.toISOString()}
                  type="button"
                  onClick={() => onSelectDay(day)}
                  className="flex flex-col items-center py-1"
                >
                  <span className="text-[10px] font-medium text-zinc-400">
                    {formatWeekdayShort(day)}
                  </span>
                  <span
                    className={`mt-1 flex size-9 items-center justify-center rounded-full text-sm tabular-nums ${
                      isSelected
                        ? "bg-blue-500 font-semibold text-white"
                        : isToday
                          ? "font-semibold text-blue-500"
                          : "text-zinc-700"
                    }`}
                  >
                    {day.getUTCDate()}
                  </span>
                  <div className="mt-1 flex h-2 items-center gap-0.5">
                    {scheduleDots.map((color, j) => (
                      <span
                        key={j}
                        className="size-1 rounded-full"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                    {hasTask && <span className="size-1 rounded-full bg-zinc-400" />}
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <button
        type="button"
        onClick={onToggle}
        aria-expanded={expanded}
        aria-label={expanded ? "주간 보기로 접기" : "월간 달력 펼치기"}
        className="flex w-full justify-center py-3"
      >
        <span className="h-1 w-10 rounded-full bg-zinc-300" />
      </button>
    </section>
  );
}
