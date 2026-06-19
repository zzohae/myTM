import { TaskRow } from "@/components/tasks/TaskRow";
import { formatTime } from "@/lib/date/day-range";
import { ScheduleTitle } from "@/components/schedules/ScheduleTitle";
import { formatWeekdayShort, isSameKstDay, toKstDate } from "@/lib/date/calendar";
import { taskOccursOnDay } from "@/lib/tasks/recurrence";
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
    <section className="theme-surface mt-5 rounded-2xl border p-5 shadow-sm">
      <header className="mb-4">
        <div className="flex items-baseline gap-3">
          <h2 className="theme-surface-text text-2xl font-bold tabular-nums">
            {formatDayHeader(selectedDay)}
          </h2>
          <p className="theme-surface-text-muted text-sm">
            {summaryLabel}: {schedules.length} events and {tasks.length} tasks
          </p>
        </div>
      </header>

      {schedules.length === 0 && tasks.length === 0 ? (
        <p className="theme-surface-text-subtle py-10 text-center text-sm">
          등록된 일정과 할 일이 없습니다.
        </p>
      ) : (
        <div className="space-y-5">
          {schedules.length > 0 && (
            <div className="space-y-2">
              {schedules.map((schedule) => {
                const color = schedule.groups?.color_code ?? "#a1a1aa";
                return (
                  <article
                    key={schedule.id}
                    className="theme-surface-item rounded-lg border px-3 py-2"
                  >
                    <div className="flex items-start gap-2">
                      <span
                        className="mt-1.5 size-2 shrink-0 rounded-full"
                        style={{ backgroundColor: color }}
                        aria-hidden="true"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="theme-surface-text-muted text-xs font-medium tabular-nums">
                          {formatTime(schedule.start_time)} – {formatTime(schedule.end_time)}
                        </p>
                        <p className="mt-0.5 text-sm">
                          <ScheduleTitle schedule={schedule} surface showCategory={false} />
                        </p>
                        {schedule.description && (
                          <p className="theme-surface-text-muted mt-0.5 text-sm">{schedule.description}</p>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}

          {tasks.length > 0 && (
            <ul
              className={`space-y-2 ${schedules.length > 0 ? "theme-surface-border border-t pt-4" : ""}`}
            >
              {tasks.map((task) => (
                <li key={task.id} className="theme-surface-item rounded-lg border px-2 py-1">
                  <TaskRow task={task} compact surface showCategory={false} />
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
  return tasks.filter((task) => taskOccursOnDay(task, day));
}
