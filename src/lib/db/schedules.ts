import { createClient } from "@/lib/supabase/server";
import type { ScheduleWithGroup } from "@/types/app.types";

export async function getSchedulesForDay(dayStart: Date, dayEnd: Date): Promise<ScheduleWithGroup[]> {
  return getSchedulesBetween(dayStart, dayEnd);
}

export async function getSchedulesBetween(
  rangeStart: Date,
  rangeEnd: Date,
): Promise<ScheduleWithGroup[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("schedules")
    .select("*, groups ( main_category, sub_category, color_code, symbol )")
    .gte("start_time", rangeStart.toISOString())
    .lt("start_time", rangeEnd.toISOString())
    .order("start_time");

  if (error) {
    throw new Error(`schedules 조회 실패: ${error.message}`);
  }

  return (data ?? []) as ScheduleWithGroup[];
}

export async function countSchedulesBetween(start: Date, end: Date): Promise<number> {
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("schedules")
    .select("*", { count: "exact", head: true })
    .gte("start_time", start.toISOString())
    .lt("start_time", end.toISOString());

  if (error) {
    throw new Error(`schedules count 실패: ${error.message}`);
  }

  return count ?? 0;
}
