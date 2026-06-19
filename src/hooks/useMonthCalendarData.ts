"use client";

import { useCallback, useState } from "react";
import { shiftMonth } from "@/lib/date/calendar";
import type { ScheduleWithGroup, TaskWithGroup } from "@/types/app.types";

interface UseMonthCalendarDataOptions {
  initialYear: number;
  initialMonth: number;
  initialSchedules: ScheduleWithGroup[];
  initialTasks: TaskWithGroup[];
}

export function useMonthCalendarData({
  initialYear,
  initialMonth,
  initialSchedules,
  initialTasks,
}: UseMonthCalendarDataOptions) {
  const [viewYear, setViewYear] = useState(initialYear);
  const [viewMonth, setViewMonth] = useState(initialMonth);
  const [schedules, setSchedules] = useState(initialSchedules);
  const [tasks, setTasks] = useState(initialTasks);
  const [loading, setLoading] = useState(false);

  const loadMonth = useCallback(
    async (year: number, month: number) => {
      if (year === initialYear && month === initialMonth) {
        setSchedules(initialSchedules);
        setTasks(initialTasks);
        return;
      }

      setLoading(true);
      try {
        const response = await fetch(
          `/api/dashboard/month?year=${year}&month=${month}`,
        );
        if (!response.ok) {
          throw new Error("month fetch failed");
        }
        const data = (await response.json()) as {
          schedules: ScheduleWithGroup[];
          tasks: TaskWithGroup[];
        };
        setSchedules(data.schedules);
        setTasks(data.tasks);
      } catch {
        setSchedules([]);
        setTasks([]);
      } finally {
        setLoading(false);
      }
    },
    [initialYear, initialMonth, initialSchedules, initialTasks],
  );

  const goToMonth = useCallback(
    (year: number, month: number) => {
      setViewYear(year);
      setViewMonth(month);
      void loadMonth(year, month);
    },
    [loadMonth],
  );

  const goPrevMonth = useCallback(() => {
    const next = shiftMonth(viewYear, viewMonth, -1);
    goToMonth(next.year, next.month);
  }, [goToMonth, viewMonth, viewYear]);

  const goNextMonth = useCallback(() => {
    const next = shiftMonth(viewYear, viewMonth, 1);
    goToMonth(next.year, next.month);
  }, [goToMonth, viewMonth, viewYear]);

  return {
    viewYear,
    viewMonth,
    schedules,
    tasks,
    loading,
    goPrevMonth,
    goNextMonth,
    goToMonth,
  };
}
