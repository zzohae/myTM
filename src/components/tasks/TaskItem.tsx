import { taskItemClassName } from "@/lib/tasks/anti-procrastination";

interface TaskItemProps {
  title: string;
  isCompleted: boolean;
  completedAt?: string | null;
  showWarning?: boolean;
  groupLabel?: string;
  colorCode?: string;
  disabled?: boolean;
  onToggle?: () => void;
}

export function TaskItem({
  title,
  isCompleted,
  completedAt,
  showWarning = false,
  groupLabel,
  colorCode,
  disabled = false,
  onToggle,
}: TaskItemProps) {
  return (
    <li
      className={`flex items-start gap-2 rounded-lg border border-zinc-200 bg-white px-3 py-2 shadow-sm ${taskItemClassName({ isCompleted, showWarning })}`}
      style={colorCode ? { borderLeftWidth: 4, borderLeftColor: colorCode } : undefined}
    >
      <input
        type="checkbox"
        checked={isCompleted}
        disabled={disabled}
        onChange={onToggle}
        className="mt-1 size-4 accent-zinc-800 disabled:opacity-50"
        aria-label={`"${title}" ${isCompleted ? "미완료로" : "완료"} 표시`}
      />
      <div className="min-w-0 flex-1">
        <p className="text-zinc-900">{title}</p>
        {groupLabel && (
          <p className="mt-0.5 text-xs text-zinc-500">{groupLabel}</p>
        )}
        {showWarning && !isCompleted && (
          <p className="mt-1 text-sm text-[var(--color-warning)]">
            <span aria-hidden="true">🚫</span> Warning: 반복 할 일 미완료 누적
          </p>
        )}
        {isCompleted && completedAt && (
          <p className="mt-0.5 text-xs text-zinc-500">
            완료: {new Date(completedAt).toLocaleString("ko-KR")}
          </p>
        )}
      </div>
    </li>
  );
}
