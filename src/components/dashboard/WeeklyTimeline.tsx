import { ScheduleRow } from "@/components/schedules/ScheduleRow";
import {
  calendarDayToneClassName,
  getCalendarDayTone,
} from "@/lib/date/calendar-day-tone";
import { formatWeekdayShort, isSameKstDay, toKstDate } from "@/lib/date/calendar";
import type { ScheduleWithGroup } from "@/types/app.types";

interface WeeklyTimelineProps {
  weekDays: Date[];
  schedules: ScheduleWithGroup[];
  today: Date;
}

export function WeeklyTimeline({ weekDays, schedules, today }: WeeklyTimelineProps) {
  return (
    <section className="theme-surface rounded-2xl border p-5 shadow-sm">
      <div className="grid grid-cols-7 gap-2">
        {weekDays.map((day) => {
          const isToday = isSameKstDay(day, today);
          const daySchedules = schedules.filter((s) =>
            isSameKstDay(toKstDate(new Date(s.start_time)), day),
          );

          const dayTone = getCalendarDayTone(day);
          const weekdayClass = calendarDayToneClassName(dayTone);
          const dateClass = isToday
            ? "theme-accent-text font-bold"
            : `${weekdayClass}`;

          return (
            <div
              key={day.toISOString()}
              className={`theme-surface-item min-h-32 rounded-xl border p-2 ${
                isToday ? "border-2 border-[var(--theme-main)]" : ""
              }`}
            >
              <div className="mb-2 text-center">
                <p className={`${weekdayClass} text-[10px] font-medium uppercase`}>
                  {formatWeekdayShort(day)}
                </p>
                <p className={`text-sm tabular-nums ${dateClass}`}>
                  {day.getUTCDate()}
                </p>
              </div>
              <div className="space-y-0.5">
                {daySchedules.length === 0 ? (
                  <p className="theme-surface-text-subtle py-2 text-center text-[10px]">—</p>
                ) : (
                  daySchedules.map((s) => (
                    <ScheduleRow key={s.id} schedule={s} compact surface showCategory={false} />
                  ))
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
