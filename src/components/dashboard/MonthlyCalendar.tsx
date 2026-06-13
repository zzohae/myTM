import {
  buildMonthGrid,
  formatMonthYear,
  isSameKstDay,
  toKstDate,
  WEEKDAYS_KO,
} from "@/lib/date/calendar";
import type { ScheduleWithGroup, TaskWithGroup } from "@/types/app.types";

interface MonthlyCalendarProps {
  year: number;
  month: number;
  today: Date;
  schedules: ScheduleWithGroup[];
  tasks: TaskWithGroup[];
  selectedDay?: Date;
  onSelectDay?: (day: Date) => void;
}

export function MonthlyCalendar({
  year,
  month,
  today,
  schedules,
  tasks,
  selectedDay,
  onSelectDay,
}: MonthlyCalendarProps) {
  const cells = buildMonthGrid(year, month);
  const label = formatMonthYear(new Date(Date.UTC(year, month, 1)));
  const interactive = Boolean(onSelectDay);

  function dotsForDay(day: Date) {
    const scheduleDots = schedules
      .filter((s) => isSameKstDay(toKstDate(new Date(s.start_time)), day))
      .map((s) => s.groups?.color_code ?? "#a1a1aa")
      .slice(0, 3);

    const hasTask = tasks.some((t) =>
      isSameKstDay(toKstDate(new Date(t.deadline)), day),
    );

    return { scheduleDots, hasTask };
  }

  function renderDayCell(cell: { date: Date; day: number }) {
    const isToday = isSameKstDay(cell.date, today);
    const isSelected = selectedDay
      ? isSameKstDay(cell.date, selectedDay)
      : false;
    const { scheduleDots, hasTask } = dotsForDay(cell.date);

    const dayContent = (
      <>
        <span
          className={`flex size-8 items-center justify-center rounded-full text-sm tabular-nums ${
            isSelected
              ? "bg-blue-500 font-semibold text-white"
              : isToday
                ? "bg-zinc-900 font-bold text-white"
                : "text-zinc-700"
          }`}
        >
          {cell.day}
        </span>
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
              className={`size-1 rounded-full ${isSelected || isToday ? "bg-zinc-300" : "bg-zinc-400"}`}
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
          className="flex aspect-square flex-col items-center justify-center rounded-lg hover:bg-zinc-50"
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
    <section className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm">
      <h2 className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
        월간
      </h2>
      <p className="mt-1 text-lg font-semibold text-zinc-900">{label}</p>

      <div className="mt-4 grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS_KO.map((d) => (
          <div key={d} className="py-1 text-[10px] font-medium text-zinc-400">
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
