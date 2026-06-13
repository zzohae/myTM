import { TaskRow } from "@/components/tasks/TaskRow";
import { formatTime } from "@/lib/date/day-range";
import { formatWeekdayShort, isSameKstDay, toKstDate } from "@/lib/date/calendar";
import type { ScheduleWithGroup, TaskWithGroup } from "@/types/app.types";

interface MobileDayContentProps {
  selectedDay: Date;
  today: Date;
  schedules: ScheduleWithGroup[];
  tasks: TaskWithGroup[];
}

function formatDayHeader(day: Date) {
  const weekday = formatWeekdayShort(day).replace(".", "").toUpperCase();
  return `${day.getUTCDate()} ${weekday}`;
}

export function MobileDayContent({
  selectedDay,
  today,
  schedules,
  tasks,
}: MobileDayContentProps) {
  const isToday = isSameKstDay(selectedDay, today);
  const summaryLabel = isToday ? "Today" : "Selected";

  return (
    <section className="mt-5">
      <header className="mb-4">
        <div className="flex items-baseline gap-3">
          <h2 className="text-2xl font-bold tabular-nums text-zinc-900">
            {formatDayHeader(selectedDay)}
          </h2>
          <p className="text-sm text-zinc-500">
            {summaryLabel}: {schedules.length} events and {tasks.length} tasks
          </p>
        </div>
      </header>

      {schedules.length === 0 && tasks.length === 0 ? (
        <p className="py-10 text-center text-sm text-zinc-400">
          등록된 일정과 할 일이 없습니다.
        </p>
      ) : (
        <div className="space-y-5">
          {schedules.length > 0 && (
            <div className="space-y-3">
              {schedules.map((schedule) => {
                const color = schedule.groups?.color_code ?? "#3b82f6";
                return (
                  <article
                    key={schedule.id}
                    className="rounded-2xl px-4 py-3"
                    style={{ backgroundColor: `${color}22` }}
                  >
                    <p className="text-xs font-medium tabular-nums text-zinc-600">
                      {formatTime(schedule.start_time)} – {formatTime(schedule.end_time)}
                    </p>
                    <p className="mt-1 text-base font-semibold text-zinc-900">
                      {schedule.title}
                    </p>
                    {schedule.description && (
                      <p className="mt-0.5 text-sm text-zinc-600">{schedule.description}</p>
                    )}
                    {schedule.groups && (
                      <p className="mt-1 text-xs text-zinc-500">
                        {schedule.groups.sub_category}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          )}

          {tasks.length > 0 && (
            <ul className="space-y-2 border-t border-zinc-100 pt-4">
              {tasks.map((task) => (
                <li key={task.id} className="px-1">
                  <TaskRow task={task} compact />
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}

export function filterSchedulesByDay(
  schedules: ScheduleWithGroup[],
  day: Date,
): ScheduleWithGroup[] {
  return schedules.filter((s) =>
    isSameKstDay(toKstDate(new Date(s.start_time)), day),
  );
}

export function filterTasksByDay(tasks: TaskWithGroup[], day: Date): TaskWithGroup[] {
  return tasks.filter((t) => isSameKstDay(toKstDate(new Date(t.deadline)), day));
}
