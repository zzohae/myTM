"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { TaskItem } from "@/components/tasks/TaskItem";
import { shouldShowTaskWarning } from "@/lib/tasks/anti-procrastination";
import type { TaskWithGroup } from "@/types/app.types";

interface TaskListProps {
  tasks: TaskWithGroup[];
}

export function TaskList({ tasks }: TaskListProps) {
  const router = useRouter();
  const [pendingId, setPendingId] = useState<number | null>(null);

  const handleToggle = useCallback(
    async (taskId: number, currentCompleted: boolean) => {
      setPendingId(taskId);
      try {
        const response = await fetch(`/api/tasks/${taskId}/toggle`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ is_completed: !currentCompleted }),
        });

        if (!response.ok) {
          throw new Error("Failed to update task");
        }

        router.refresh();
      } finally {
        setPendingId(null);
      }
    },
    [router],
  );

  if (tasks.length === 0) {
    return (
      <p className="text-sm text-zinc-500">오늘 마감인 할 일이 없습니다.</p>
    );
  }

  return (
    <ul className="space-y-2">
      {tasks.map((task) => (
        <TaskItem
          key={task.id}
          title={task.title}
          isCompleted={task.is_completed}
          completedAt={task.completed_at}
          showWarning={shouldShowTaskWarning(task)}
          groupLabel={
            task.groups
              ? `${task.groups.symbol ?? ""} ${task.groups.main_category} · ${task.groups.sub_category}`.trim()
              : undefined
          }
          colorCode={task.groups?.color_code}
          disabled={pendingId === task.id}
          onToggle={() => handleToggle(task.id, task.is_completed)}
        />
      ))}
    </ul>
  );
}
