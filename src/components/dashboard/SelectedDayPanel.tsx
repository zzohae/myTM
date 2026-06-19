"use client";

import { useState } from "react";
import { ChevronLeftIcon } from "@/components/icons/ChevronLeftIcon";
import { ScheduleRow } from "@/components/schedules/ScheduleRow";
import { TaskRow } from "@/components/tasks/TaskRow";
import { toKstDate } from "@/lib/date/calendar";
import type { ScheduleWithGroup, TaskWithGroup } from "@/types/app.types";

interface SelectedDayPanelProps {
  dateLabel: string;
  schedules: ScheduleWithGroup[];
  tasks: TaskWithGroup[];
  overdueTasks: TaskWithGroup[];
}

function formatOverdueLabel(deadline: string) {
  const deadlineDay = toKstDate(new Date(deadline));
  const today = toKstDate();
  const diffDays = Math.floor(
    (today.getTime() - deadlineDay.getTime()) / (1000 * 60 * 60 * 24),
  );
  if (diffDays === 0) return "오늘 마감";
  if (diffDays === 1) return "1일 경과";
  return `${diffDays}일 경과`;
}

export function SelectedDayPanel({
  dateLabel,
  schedules,
  tasks,
  overdueTasks,
}: SelectedDayPanelProps) {
  const [showOverdue, setShowOverdue] = useState(false);

  return (
    <section className="theme-surface relative flex min-h-[420px] flex-col overflow-hidden rounded-2xl border shadow-sm">
      {/* 선택일 일정 */}
      <div
        className={`flex min-h-0 flex-1 flex-col p-5 transition-transform duration-300 ease-in-out ${
          showOverdue ? "-translate-x-full opacity-0" : "translate-x-0 opacity-100"
        }`}
        aria-hidden={showOverdue}
      >
        <header>
          <p className="theme-surface-text text-base font-semibold">{dateLabel}</p>
          <p className="theme-surface-text-muted mt-0.5 text-xs">
            {schedules.length}개의 일정 · {tasks.length}개의 할 일
          </p>
        </header>

        <div className="mt-4 flex-1 space-y-4 overflow-y-auto">
          <ul className="space-y-2">
            {schedules.length === 0 ? (
              <li className="theme-surface-text-subtle py-6 text-center text-sm">
                이 날짜에 등록된 일정이 없습니다.
              </li>
            ) : (
              schedules.map((schedule) => (
                <li
                  key={schedule.id}
                  className="theme-surface-item rounded-lg border px-3 py-2"
                >
                  <ScheduleRow schedule={schedule} surface />
                </li>
              ))
            )}
          </ul>

          <ul
            className={`space-y-2 ${schedules.length > 0 ? "theme-surface-border border-t pt-4" : ""}`}
          >
            {tasks.length === 0 ? (
              <li className="theme-surface-text-subtle py-6 text-center text-sm">
                이 날짜에 등록된 할 일이 없습니다.
              </li>
            ) : (
              tasks.map((task) => (
                <li
                  key={task.id}
                  className="theme-surface-item rounded-lg border px-2 py-1"
                >
                  <TaskRow task={task} compact surface showCategory={false} />
                </li>
              ))
            )}
          </ul>
        </div>

        <button
          type="button"
          onClick={() => setShowOverdue(true)}
          className="theme-surface-border theme-surface-text-muted theme-surface-hover mt-4 w-full rounded-xl border py-3 text-sm font-medium"
        >
          밀린 할 일 {overdueTasks.length}개 &gt;
        </button>
      </div>

      {/* 밀린 할 일 슬라이드 패널 */}
      <div
        className={`theme-surface absolute inset-0 flex flex-col p-5 transition-transform duration-300 ease-in-out ${
          showOverdue ? "translate-x-0" : "translate-x-full"
        }`}
        aria-hidden={!showOverdue}
      >
        <header>
          <button
            type="button"
            onClick={() => setShowOverdue(false)}
            aria-label="일정 목록으로"
            className="theme-surface-hover theme-surface-text-muted -ml-1 flex size-8 items-center justify-center rounded-full"
          >
            <ChevronLeftIcon className="size-5" />
          </button>
        </header>

        <ul className="mt-2 flex-1 space-y-2 overflow-y-auto">
          {overdueTasks.length === 0 ? (
            <li className="theme-surface-text-subtle py-10 text-center text-sm">
              밀린 할 일이 없습니다.
            </li>
          ) : (
            overdueTasks.map((task) => (
              <li
                key={task.id}
                className="theme-surface-item rounded-lg border px-2 py-1"
              >
                <TaskRow task={task} compact surface />
                <p className="ml-6 text-[10px] font-medium text-[var(--color-warning)]">
                  {formatOverdueLabel(task.deadline)}
                </p>
              </li>
            ))
          )}
        </ul>
      </div>
    </section>
  );
}
