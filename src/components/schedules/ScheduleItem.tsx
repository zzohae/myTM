import { formatTime } from "@/lib/date/day-range";
import type { ScheduleWithGroup } from "@/types/app.types";

interface ScheduleItemProps {
  schedule: ScheduleWithGroup;
}

export function ScheduleItem({ schedule }: ScheduleItemProps) {
  const group = schedule.groups;
  const accent = group?.color_code ?? "#a1a1aa";

  return (
    <li
      className="rounded-lg border border-zinc-200 bg-white px-3 py-2 shadow-sm"
      style={{ borderLeftWidth: 4, borderLeftColor: accent }}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-medium text-zinc-900">{schedule.title}</p>
          {group && (
            <p className="mt-0.5 text-xs text-zinc-500">
              {group.symbol} {group.main_category} · {group.sub_category}
            </p>
          )}
          {schedule.description && (
            <p className="mt-1 text-sm text-zinc-600">{schedule.description}</p>
          )}
        </div>
        <time className="shrink-0 text-sm tabular-nums text-zinc-500">
          {formatTime(schedule.start_time)}–{formatTime(schedule.end_time)}
        </time>
      </div>
    </li>
  );
}
