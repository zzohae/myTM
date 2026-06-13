import { ScheduleRow } from "@/components/schedules/ScheduleRow";
import { formatWeekdayShort, isSameKstDay, toKstDate } from "@/lib/date/calendar";
import type { ScheduleWithGroup } from "@/types/app.types";

interface WeeklyTimelineProps {
  weekDays: Date[];
  schedules: ScheduleWithGroup[];
  today: Date;
}

export function WeeklyTimeline({ weekDays, schedules, today }: WeeklyTimelineProps) {
  return (
    <section className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm">
      <h2 className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
        이번 주
      </h2>
      <div className="mt-4 grid grid-cols-7 gap-2">
        {weekDays.map((day) => {
          const isToday = isSameKstDay(day, today);
          const daySchedules = schedules.filter((s) =>
            isSameKstDay(toKstDate(new Date(s.start_time)), day),
          );

          return (
            <div
              key={day.toISOString()}
              className={`min-h-32 rounded-xl border p-2 ${
                isToday
                  ? "border-zinc-300 bg-zinc-50"
                  : "border-zinc-100 bg-zinc-50/50"
              }`}
            >
              <div className="mb-2 text-center">
                <p className="text-[10px] font-medium uppercase text-zinc-400">
                  {formatWeekdayShort(day)}
                </p>
                <p
                  className={`text-sm tabular-nums ${
                    isToday ? "font-bold text-zinc-900" : "text-zinc-600"
                  }`}
                >
                  {day.getUTCDate()}
                </p>
              </div>
              <div className="space-y-0.5">
                {daySchedules.length === 0 ? (
                  <p className="py-2 text-center text-[10px] text-zinc-300">—</p>
                ) : (
                  daySchedules.map((s) => (
                    <ScheduleRow key={s.id} schedule={s} compact />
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
