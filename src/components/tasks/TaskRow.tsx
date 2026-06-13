"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { shouldShowTaskWarning, taskItemClassName } from "@/lib/tasks/anti-procrastination";
import { formatTime } from "@/lib/date/day-range";
import type { TaskWithGroup } from "@/types/app.types";

interface TaskRowProps {
  task: TaskWithGroup;
  showDeadline?: boolean;
  compact?: boolean;
}

export function TaskRow({ task, showDeadline = false, compact = false }: TaskRowProps) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const showWarning = shouldShowTaskWarning(task);

  const handleToggle = useCallback(async () => {
    setPending(true);
    try {
      await fetch(`/api/tasks/${task.id}/toggle`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ is_completed: !task.is_completed }),
      });
      router.refresh();
    } finally {
      setPending(false);
    }
  }, [task.id, task.is_completed, router]);

  return (
    <div
      className={`flex items-start gap-2.5 ${compact ? "py-1" : "py-1.5"} ${taskItemClassName({ isCompleted: task.is_completed, showWarning })}`}
    >
      <input
        type="checkbox"
        checked={task.is_completed}
        disabled={pending}
        onChange={handleToggle}
        className="mt-1 size-4 shrink-0 accent-zinc-700 disabled:opacity-50"
        aria-label={`"${task.title}" ${task.is_completed ? "미완료" : "완료"}`}
      />
      <div className="min-w-0 flex-1">
        <div className="flex items-baseline gap-1.5">
          {showWarning && !task.is_completed && (
            <span className="text-[var(--color-warning)]" aria-hidden="true">
              ⚠️
            </span>
          )}
          <p className={`flex-1 text-zinc-900 ${compact ? "text-sm" : "text-sm"}`}>
            {task.title}
          </p>
          {showDeadline && (
            <time className="shrink-0 text-xs tabular-nums text-zinc-500">
              {formatTime(task.deadline)}
            </time>
          )}
        </div>
        {task.groups && (
          <p className="mt-0.5 text-xs text-zinc-400">{task.groups.sub_category}</p>
        )}
        {task.is_completed && task.completed_at && (
          <p className="mt-0.5 text-xs text-zinc-400">
            완료 {new Date(task.completed_at).toLocaleString("ko-KR")}
          </p>
        )}
      </div>
    </div>
  );
}
