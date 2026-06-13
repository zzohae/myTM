import { DashboardHeader } from "@/components/dashboard/DashboardHeader";
import { DesktopDashboard } from "@/components/dashboard/DesktopDashboard";
import { MobileDashboard } from "@/components/dashboard/MobileDashboard";
import {
  formatDayLabel,
  getDayRange,
  getMonthRange,
  getWeekRange,
  toKstDate,
} from "@/lib/date/calendar";
import { getSchedulesBetween } from "@/lib/db/schedules";
import { getOverdueTasks, getTasksBetween } from "@/lib/db/tasks";
import type { ScheduleWithGroup, TaskWithGroup } from "@/types/app.types";

export interface DashboardData {
  dateLabel: string;
  todayIso: string;
  year: number;
  month: number;
  weekDays: Date[];
  today: Date;
  todaySchedules: ScheduleWithGroup[];
  todayTasks: TaskWithGroup[];
  weekSchedules: ScheduleWithGroup[];
  monthSchedules: ScheduleWithGroup[];
  monthTasks: TaskWithGroup[];
  overdueTasks: TaskWithGroup[];
}

export async function loadDashboardData(): Promise<DashboardData> {
  const { dayStart, dayEnd } = getDayRange();
  const { weekStart, weekEnd, days: weekDays } = getWeekRange();
  const { monthStart, monthEnd, year, month } = getMonthRange();
  const today = toKstDate();

  const [
    todaySchedules,
    todayTasks,
    weekSchedules,
    monthSchedules,
    monthTasks,
    overdueTasks,
  ] = await Promise.all([
    getSchedulesBetween(dayStart, dayEnd),
    getTasksBetween(dayStart, dayEnd),
    getSchedulesBetween(weekStart, weekEnd),
    getSchedulesBetween(monthStart, monthEnd),
    getTasksBetween(monthStart, monthEnd),
    getOverdueTasks(),
  ]);

  return {
    dateLabel: formatDayLabel(today),
    todayIso: today.toISOString(),
    year,
    month,
    weekDays,
    today,
    todaySchedules,
    todayTasks,
    weekSchedules,
    monthSchedules,
    monthTasks,
    overdueTasks,
  };
}

interface HybridDashboardProps {
  data: DashboardData;
}

export function HybridDashboard({ data }: HybridDashboardProps) {
  return (
    <main className="mx-auto min-h-dvh max-w-6xl px-4 py-5 md:px-6 md:py-8">
      <DashboardHeader />

      <div className="md:hidden">
        <MobileDashboard
          today={data.todayIso}
          weekDays={data.weekDays.map((d) => d.toISOString())}
          year={data.year}
          month={data.month}
          monthSchedules={data.monthSchedules}
          monthTasks={data.monthTasks}
        />
      </div>

      <div className="hidden md:block">
        <DesktopDashboard
          todayIso={data.todayIso}
          year={data.year}
          month={data.month}
          weekDays={data.weekDays.map((d) => d.toISOString())}
          monthSchedules={data.monthSchedules}
          monthTasks={data.monthTasks}
          weekSchedules={data.weekSchedules}
          overdueTasks={data.overdueTasks}
        />
      </div>
    </main>
  );
}
