"use client";

import { useMemo, useState } from "react";
import { CalendarAccordion } from "@/components/dashboard/CalendarAccordion";
import {
  filterSchedulesByDay,
  filterTasksByDay,
  MobileDayContent,
} from "@/components/dashboard/MobileDayContent";
import { useMonthCalendarData } from "@/hooks/useMonthCalendarData";
import {
  alignDayToMonth,
  getWeekRange,
  shiftMonth,
  toKstDate,
} from "@/lib/date/calendar";
import type { ScheduleWithGroup, TaskWithGroup } from "@/types/app.types";

interface MobileDashboardProps {
  today: string;
  year: number;
  month: number;
  monthSchedules: ScheduleWithGroup[];
  monthTasks: TaskWithGroup[];
}

export function MobileDashboard({
  today,
  year,
  month,
  monthSchedules,
  monthTasks,
}: MobileDashboardProps) {
  const todayDate = useMemo(() => toKstDate(new Date(today)), [today]);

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

  const [expanded, setExpanded] = useState(false);
  const [selectedDay, setSelectedDay] = useState<Date>(todayDate);

  const weekDayDates = useMemo(
    () => getWeekRange(selectedDay).days,
    [selectedDay],
  );

  const selectedSchedules = useMemo(
    () => filterSchedulesByDay(schedules, selectedDay),
    [schedules, selectedDay],
  );
  const selectedTasks = useMemo(
    () => filterTasksByDay(tasks, selectedDay),
    [tasks, selectedDay],
  );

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
    setSelectedDay(todayDate);
    goToMonth(todayDate.getUTCFullYear(), todayDate.getUTCMonth());
  }

  return (
    <div>
      <CalendarAccordion
        year={viewYear}
        month={viewMonth}
        today={todayDate}
        weekDays={weekDayDates}
        selectedDay={selectedDay}
        onSelectDay={setSelectedDay}
        expanded={expanded}
        onToggle={() => setExpanded((v) => !v)}
        onPrevMonth={handlePrevMonth}
        onNextMonth={handleNextMonth}
        onResetToday={handleResetToday}
        monthLoading={loading}
        schedules={schedules}
        tasks={tasks}
      />

      <MobileDayContent
        selectedDay={selectedDay}
        today={todayDate}
        schedules={selectedSchedules}
        tasks={selectedTasks}
      />
    </div>
  );
}
