import type { ScheduleWithGroup } from "@/types/app.types";

interface ScheduleTitleProps {
  schedule: ScheduleWithGroup;
  className?: string;
  titleClassName?: string;
  surface?: boolean;
  showCategory?: boolean;
}

export function ScheduleTitle({
  schedule,
  className = "",
  titleClassName,
  surface = false,
  showCategory = true,
}: ScheduleTitleProps) {
  const groups = schedule.groups;
  const titleClass =
    titleClassName ??
    (surface ? "font-semibold theme-surface-text" : "font-semibold text-zinc-900");
  const prefixClass = surface ? "theme-surface-text-subtle font-normal" : "font-normal text-zinc-400";

  return (
    <span className={className}>
      {showCategory && groups && (
        <span className={prefixClass}>
          [{groups.main_category}/{groups.sub_category}]{" "}
        </span>
      )}
      <span className={titleClass}>{schedule.title}</span>
    </span>
  );
}
