"use client";

import { useState } from "react";
import { ScheduleRow } from "@/components/schedules/ScheduleRow";
import { TaskRow } from "@/components/tasks/TaskRow";
import { toKstDate } from "@/lib/date/calendar";
import type { ScheduleWithGroup, TaskWithGroup } from "@/types/app.types";

interface SelectedDayPanelProps {
  dateLabel: string;
  schedules: ScheduleWithGroup[];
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
  overdueTasks,
}: SelectedDayPanelProps) {
  const [showOverdue, setShowOverdue] = useState(false);

  return (
    <section className="relative flex min-h-[420px] flex-col overflow-hidden rounded-2xl border border-zinc-200/80 bg-white shadow-sm">
      {/* 선택일 일정 */}
      <div
        className={`flex min-h-0 flex-1 flex-col p-5 transition-transform duration-300 ease-in-out ${
          showOverdue ? "-translate-x-full opacity-0" : "translate-x-0 opacity-100"
        }`}
        aria-hidden={showOverdue}
      >
        <header>
          <h2 className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
            일정
          </h2>
          <p className="mt-1 text-base font-semibold text-zinc-900">{dateLabel}</p>
          <p className="mt-0.5 text-xs text-zinc-500">
            {schedules.length}개의 일정
          </p>
        </header>

        <ul className="mt-4 flex-1 space-y-2 overflow-y-auto">
          {schedules.length === 0 ? (
            <li className="py-10 text-center text-sm text-zinc-400">
              이 날짜에 등록된 일정이 없습니다.
            </li>
          ) : (
            schedules.map((schedule) => (
              <li
                key={schedule.id}
                className="rounded-lg border border-zinc-100 bg-zinc-50/50 px-3 py-2"
              >
                <ScheduleRow schedule={schedule} />
              </li>
            ))
          )}
        </ul>

        <button
          type="button"
          onClick={() => setShowOverdue(true)}
          className="mt-4 w-full rounded-xl border border-zinc-200 py-3 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
        >
          밀린 할 일 {overdueTasks.length}개 &gt;
        </button>
      </div>

      {/* 밀린 할 일 슬라이드 패널 */}
      <div
        className={`absolute inset-0 flex flex-col bg-white p-5 transition-transform duration-300 ease-in-out ${
          showOverdue ? "translate-x-0" : "translate-x-full"
        }`}
        aria-hidden={!showOverdue}
      >
        <header className="flex items-center justify-between">
          <div>
            <h2 className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
              밀린 할 일
            </h2>
            <p className="mt-1 text-base font-semibold text-zinc-900">
              {overdueTasks.length}개
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowOverdue(false)}
            className="text-sm font-medium text-zinc-500 hover:text-zinc-800"
          >
            닫기
          </button>
        </header>

        <p className="mt-1 text-xs text-zinc-500">
          마감일이 지났지만 아직 완료하지 않은 항목입니다.
        </p>

        <ul className="mt-4 flex-1 space-y-2 overflow-y-auto">
          {overdueTasks.length === 0 ? (
            <li className="py-10 text-center text-sm text-zinc-400">
              밀린 할 일이 없습니다.
            </li>
          ) : (
            overdueTasks.map((task) => (
              <li
                key={task.id}
                className="rounded-lg border border-zinc-100 px-2 py-1"
              >
                <TaskRow task={task} compact />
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
