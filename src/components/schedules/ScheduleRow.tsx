import { ScheduleTitle } from "@/components/schedules/ScheduleTitle";
import { formatTime } from "@/lib/date/day-range";
import type { ScheduleWithGroup } from "@/types/app.types";

interface ScheduleRowProps {
  schedule: ScheduleWithGroup;
  compact?: boolean;
  surface?: boolean;
  showCategory?: boolean;
}

export function ScheduleRow({
  schedule,
  compact = false,
  surface = false,
  showCategory = true,
}: ScheduleRowProps) {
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
          <p className="text-sm">
            <ScheduleTitle
              schedule={schedule}
              surface={surface}
              showCategory={showCategory}
              titleClassName={surface ? "font-medium theme-surface-text" : "font-medium text-zinc-900"}
            />
          </p>
          {!compact && (
            <time
              className={`shrink-0 text-xs tabular-nums ${
                surface ? "theme-surface-text-muted" : "text-zinc-500"
              }`}
            >
              {formatTime(schedule.start_time)}–{formatTime(schedule.end_time)}
            </time>
          )}
        </div>
      </div>
    </div>
  );
}
