import { NextResponse } from "next/server";
import { getMonthRangeFor } from "@/lib/date/calendar";
import { getSchedulesBetween } from "@/lib/db/schedules";
import { getTasksForCalendarRange } from "@/lib/db/tasks";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const year = Number(searchParams.get("year"));
    const month = Number(searchParams.get("month"));

    if (
      !Number.isFinite(year) ||
      !Number.isFinite(month) ||
      month < 0 ||
      month > 11
    ) {
      return NextResponse.json({ error: "invalid year or month" }, { status: 400 });
    }

    const { monthStart, monthEnd } = getMonthRangeFor(year, month);
    const [schedules, tasks] = await Promise.all([
      getSchedulesBetween(monthStart, monthEnd),
      getTasksForCalendarRange(monthStart, monthEnd),
    ]);

    return NextResponse.json({ schedules, tasks });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Fetch failed";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
