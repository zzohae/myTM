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

export async function getSchedulesByGroup(groupId: number): Promise<ScheduleWithGroup[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("schedules")
    .select("*, groups ( main_category, sub_category, color_code, symbol )")
    .eq("group_id", groupId)
    .order("start_time", { ascending: false });

  if (error) {
    throw new Error(`schedules 조회 실패: ${error.message}`);
  }

  return (data ?? []) as ScheduleWithGroup[];
}

export async function createSchedule(input: {
  title: string;
  group_id: number;
  start_time: string;
  end_time: string;
  description?: string | null;
}): Promise<ScheduleWithGroup> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("schedules")
    .insert({
      title: input.title.trim(),
      group_id: input.group_id,
      start_time: input.start_time,
      end_time: input.end_time,
      description: input.description ?? null,
    })
    .select("*, groups ( main_category, sub_category, color_code, symbol )")
    .single();

  if (error) {
    throw new Error(`일정 추가 실패: ${error.message}`);
  }

  return data as ScheduleWithGroup;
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
