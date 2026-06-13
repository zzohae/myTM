import Link from "next/link";
import { ScheduleItem } from "@/components/schedules/ScheduleItem";
import { TaskList } from "@/components/tasks/TaskList";
import type { ScheduleWithGroup, TaskWithGroup } from "@/types/app.types";

interface DailyTimelineProps {
  dateLabel: string;
  schedules: ScheduleWithGroup[];
  tasks: TaskWithGroup[];
}

export function DailyTimeline({ dateLabel, schedules, tasks }: DailyTimelineProps) {
  return (
    <div className="space-y-8">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm text-zinc-500">Day View</p>
          <h2 className="text-xl font-bold text-zinc-900">{dateLabel}</h2>
        </div>
        <Link
          href="/"
          className="text-sm text-zinc-600 underline-offset-4 hover:text-zinc-900 hover:underline"
        >
          ← 홈
        </Link>
      </header>

      <section className="space-y-3">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-500">
          일정 ({schedules.length})
        </h3>
        {schedules.length === 0 ? (
          <p className="text-sm text-zinc-500">오늘 등록된 일정이 없습니다.</p>
        ) : (
          <ul className="space-y-2">
            {schedules.map((schedule) => (
              <ScheduleItem key={schedule.id} schedule={schedule} />
            ))}
          </ul>
        )}
      </section>

      <section className="space-y-3">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-zinc-500">
          할 일 ({tasks.length})
        </h3>
        <TaskList tasks={tasks} />
      </section>
    </div>
  );
}
