import { DesktopDashboard } from "@/components/dashboard/DesktopDashboard";
import { MobileDashboard } from "@/components/dashboard/MobileDashboard";
import { OverloadRestAlert } from "@/components/load/OverloadRestAlert";
import { PageShell } from "@/components/layout/PageShell";
import {
  formatDayLabel,
  getDayRange,
  getMonthRange,
  getWeekRange,
  kstToUtcRange,
  toKstDate,
} from "@/lib/date/calendar";
import { getSchedulesBetween } from "@/lib/db/schedules";
import {
  getOverdueTasks,
  getRecurringIncompleteTasks,
  getTasksForCalendarRange,
  getTasksBetween,
} from "@/lib/db/tasks";
import {
  buildDayLoadEntries,
  shouldShowOverloadRestAlert,
} from "@/lib/load-score";
import type { ScheduleWithGroup, TaskWithGroup } from "@/types/app.types";

export const OVERLOAD_LOOKBACK_DAYS = 3;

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
  showOverloadRestAlert: boolean;
}

function getOverloadLookbackDays(todayKst: Date, dayCount: number): Date[] {
  const days: Date[] = [];
  for (let offset = dayCount - 1; offset >= 0; offset--) {
    const day = new Date(todayKst);
    day.setUTCDate(day.getUTCDate() - offset);
    days.push(day);
  }
  return days;
}

export async function loadDashboardData(): Promise<DashboardData> {
  const { dayStart, dayEnd } = getDayRange();
  const { weekStart, weekEnd, days: weekDays } = getWeekRange();
  const { monthStart, monthEnd, year, month } = getMonthRange();
  const today = toKstDate();
  const lookbackDays = getOverloadLookbackDays(today, OVERLOAD_LOOKBACK_DAYS);
  const { dayStart: lookbackStart } = kstToUtcRange(lookbackDays[0]);

  const [
    todaySchedules,
    todayTasks,
    weekSchedules,
    monthSchedules,
    monthTasks,
    overdueTasks,
    lookbackSchedules,
    lookbackTasks,
    recurringIncompleteTasks,
  ] = await Promise.all([
    getSchedulesBetween(dayStart, dayEnd),
    getTasksForCalendarRange(dayStart, dayEnd),
    getSchedulesBetween(weekStart, weekEnd),
    getSchedulesBetween(monthStart, monthEnd),
    getTasksForCalendarRange(monthStart, monthEnd),
    getOverdueTasks(),
    getSchedulesBetween(lookbackStart, dayEnd),
    getTasksBetween(lookbackStart, dayEnd),
    getRecurringIncompleteTasks(),
  ]);

  const loadEntries = buildDayLoadEntries(
    lookbackDays,
    lookbackSchedules,
    lookbackTasks,
    recurringIncompleteTasks,
  );
  const showOverloadRestAlert = shouldShowOverloadRestAlert(loadEntries, today);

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
    showOverloadRestAlert,
  };
}

interface HybridDashboardProps {
  data: DashboardData;
}

export function HybridDashboard({ data }: HybridDashboardProps) {
  return (
    <PageShell>
      {data.showOverloadRestAlert && <OverloadRestAlert />}
      <div className="md:hidden">
        <MobileDashboard
          today={data.todayIso}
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
    </PageShell>
  );
}

