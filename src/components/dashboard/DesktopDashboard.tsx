"use client";

import { useMemo, useState } from "react";
import { filterSchedulesByDay, filterTasksByDay } from "@/components/dashboard/MobileDayContent";
import { MonthlyCalendar } from "@/components/dashboard/MonthlyCalendar";
import { SelectedDayPanel } from "@/components/dashboard/SelectedDayPanel";
import { WeeklyTimeline } from "@/components/dashboard/WeeklyTimeline";
import { useMonthCalendarData } from "@/hooks/useMonthCalendarData";
import {
  alignDayToMonth,
  formatDayLabel,
  shiftMonth,
  toKstDate,
} from "@/lib/date/calendar";
import type { ScheduleWithGroup, TaskWithGroup } from "@/types/app.types";

interface DesktopDashboardProps {
  todayIso: string;
  year: number;
  month: number;
  weekDays: string[];
  monthSchedules: ScheduleWithGroup[];
  monthTasks: TaskWithGroup[];
  weekSchedules: ScheduleWithGroup[];
  overdueTasks: TaskWithGroup[];
}

export function DesktopDashboard({
  todayIso,
  year,
  month,
  weekDays,
  monthSchedules,
  monthTasks,
  weekSchedules,
  overdueTasks,
}: DesktopDashboardProps) {
  const today = useMemo(() => toKstDate(new Date(todayIso)), [todayIso]);
  const weekDayDates = useMemo(
    () => weekDays.map((d) => new Date(d)),
    [weekDays],
  );

  const {
    viewYear,
    viewMonth,
    schedules,
    tasks,
    loading,
    goToMonth,
  } = useMonthCalendarData({
    initialYear: year,
    initialMonth: month,
    initialSchedules: monthSchedules,
    initialTasks: monthTasks,
  });

  const [selectedDay, setSelectedDay] = useState<Date>(today);

  const selectedSchedules = useMemo(
    () => filterSchedulesByDay(schedules, selectedDay),
    [schedules, selectedDay],
  );

  const selectedTasks = useMemo(
    () => filterTasksByDay(tasks, selectedDay),
    [tasks, selectedDay],
  );

  const selectedLabel = formatDayLabel(selectedDay);

  function handlePrevMonth() {
    const next = shiftMonth(viewYear, viewMonth, -1);
    setSelectedDay((day) => alignDayToMonth(day, next.year, next.month));
    goToMonth(next.year, next.month);
  }

  function handleNextMonth() {
    const next = shiftMonth(viewYear, viewMonth, 1);
    setSelectedDay((day) => alignDayToMonth(day, next.year, next.month));
    goToMonth(next.year, next.month);
  }

  function handleResetToday() {
    setSelectedDay(today);
    goToMonth(today.getUTCFullYear(), today.getUTCMonth());
  }

  return (
    <div className="space-y-6">
      <WeeklyTimeline
        weekDays={weekDayDates}
        schedules={weekSchedules}
        today={today}
      />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <MonthlyCalendar
          year={viewYear}
          month={viewMonth}
          today={today}
          schedules={schedules}
          tasks={tasks}
          selectedDay={selectedDay}
          onSelectDay={setSelectedDay}
          onPrevMonth={handlePrevMonth}
          onNextMonth={handleNextMonth}
          onResetToday={handleResetToday}
          monthLoading={loading}
        />
        <SelectedDayPanel
          dateLabel={selectedLabel}
          schedules={selectedSchedules}
          tasks={selectedTasks}
          overdueTasks={overdueTasks}
        />
      </div>
    </div>
  );
}
