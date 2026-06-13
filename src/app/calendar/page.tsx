import { DailyTimeline } from "@/components/calendar/DailyTimeline";
import { getDayRange } from "@/lib/date/day-range";
import { getSchedulesForDay } from "@/lib/db/schedules";
import { getTasksForDay } from "@/lib/db/tasks";

export default async function CalendarPage() {
  const { dayStart, dayEnd, label } = getDayRange();

  const [schedules, tasks] = await Promise.all([
    getSchedulesForDay(dayStart, dayEnd),
    getTasksForDay(dayStart, dayEnd),
  ]);

  return (
    <main className="mx-auto max-w-3xl p-6">
      <DailyTimeline dateLabel={label} schedules={schedules} tasks={tasks} />
    </main>
  );
}
