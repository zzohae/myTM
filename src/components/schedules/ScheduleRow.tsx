import { formatTime } from "@/lib/date/day-range";
import type { ScheduleWithGroup } from "@/types/app.types";

interface ScheduleRowProps {
  schedule: ScheduleWithGroup;
  compact?: boolean;
}

export function ScheduleRow({ schedule, compact = false }: ScheduleRowProps) {
  const color = schedule.groups?.color_code ?? "#a1a1aa";

  return (
    <div className={`flex items-start gap-2 ${compact ? "py-1" : "py-1.5"}`}>
      <span
        className="mt-1.5 size-2 shrink-0 rounded-full"
        style={{ backgroundColor: color }}
        aria-hidden="true"
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline justify-between gap-2">
          <p className={`text-zinc-900 ${compact ? "text-sm" : "text-sm font-medium"}`}>
            {schedule.title}
          </p>
          {!compact && (
            <time className="shrink-0 text-xs tabular-nums text-zinc-500">
              {formatTime(schedule.start_time)}–{formatTime(schedule.end_time)}
            </time>
          )}
        </div>
        {schedule.groups && !compact && (
          <p className="mt-0.5 text-xs text-zinc-400">
            {schedule.groups.sub_category}
          </p>
        )}
      </div>
    </div>
  );
}
