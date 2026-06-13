"use client";

import { useMemo, useState } from "react";
import { CalendarAccordion } from "@/components/dashboard/CalendarAccordion";
import {
  filterSchedulesByDay,
  filterTasksByDay,
  MobileDayContent,
} from "@/components/dashboard/MobileDayContent";
import { toKstDate } from "@/lib/date/calendar";
import type { ScheduleWithGroup, TaskWithGroup } from "@/types/app.types";

interface MobileDashboardProps {
  today: string;
  weekDays: string[];
  year: number;
  month: number;
  monthSchedules: ScheduleWithGroup[];
  monthTasks: TaskWithGroup[];
}

export function MobileDashboard({
  today,
  weekDays,
  year,
  month,
  monthSchedules,
  monthTasks,
}: MobileDashboardProps) {
  const todayDate = useMemo(() => toKstDate(new Date(today)), [today]);
  const weekDayDates = useMemo(
    () => weekDays.map((d) => new Date(d)),
    [weekDays],
  );

  const [expanded, setExpanded] = useState(false);
  const [selectedDay, setSelectedDay] = useState<Date>(todayDate);

  const selectedSchedules = useMemo(
    () => filterSchedulesByDay(monthSchedules, selectedDay),
    [monthSchedules, selectedDay],
  );
  const selectedTasks = useMemo(
    () => filterTasksByDay(monthTasks, selectedDay),
    [monthTasks, selectedDay],
  );

  return (
    <div>
      <CalendarAccordion
        year={year}
        month={month}
        today={todayDate}
        weekDays={weekDayDates}
        selectedDay={selectedDay}
        onSelectDay={setSelectedDay}
        expanded={expanded}
        onToggle={() => setExpanded((v) => !v)}
        schedules={monthSchedules}
        tasks={monthTasks}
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
