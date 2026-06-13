"use client";

import { useMemo, useState } from "react";
import { filterSchedulesByDay } from "@/components/dashboard/MobileDayContent";
import { MonthlyCalendar } from "@/components/dashboard/MonthlyCalendar";
import { SelectedDayPanel } from "@/components/dashboard/SelectedDayPanel";
import { WeeklyTimeline } from "@/components/dashboard/WeeklyTimeline";
import { formatDayLabel, toKstDate } from "@/lib/date/calendar";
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

  const [selectedDay, setSelectedDay] = useState<Date>(today);

  const selectedSchedules = useMemo(
    () => filterSchedulesByDay(monthSchedules, selectedDay),
    [monthSchedules, selectedDay],
  );

  const selectedLabel = formatDayLabel(selectedDay);

  return (
    <div className="space-y-6">
      <WeeklyTimeline
        weekDays={weekDayDates}
        schedules={weekSchedules}
        today={today}
      />
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <MonthlyCalendar
          year={year}
          month={month}
          today={today}
          schedules={monthSchedules}
          tasks={monthTasks}
          selectedDay={selectedDay}
          onSelectDay={setSelectedDay}
        />
        <SelectedDayPanel
          dateLabel={selectedLabel}
          schedules={selectedSchedules}
          overdueTasks={overdueTasks}
        />
      </div>
    </div>
  );
}
