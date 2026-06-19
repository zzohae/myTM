import { createClient } from "@/lib/supabase/server";
import { mergeTasksForCalendarRange } from "@/lib/tasks/recurrence";
import type { TaskRecurrencePayload } from "@/lib/tasks/recurrence-input";
import type { Database } from "@/types/database.types";
import type { TaskWithGroup } from "@/types/app.types";

type TaskUpdate = Database["public"]["Tables"]["tasks"]["Update"];

export async function getTasksForDay(dayStart: Date, dayEnd: Date): Promise<TaskWithGroup[]> {
  return getTasksBetween(dayStart, dayEnd);
}

export async function getTasksBetween(
  rangeStart: Date,
  rangeEnd: Date,
): Promise<TaskWithGroup[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tasks")
    .select("*, groups ( main_category, sub_category, color_code, symbol )")
    .gte("deadline", rangeStart.toISOString())
    .lt("deadline", rangeEnd.toISOString())
    .order("deadline");

  if (error) {
    throw new Error(`tasks 조회 실패: ${error.message}`);
  }

  return (data ?? []) as TaskWithGroup[];
}

export async function getTasksForCalendarRange(
  rangeStart: Date,
  rangeEnd: Date,
): Promise<TaskWithGroup[]> {
  const [rangeTasks, recurringTasks] = await Promise.all([
    getTasksBetween(rangeStart, rangeEnd),
    getRecurringIncompleteTasks(),
  ]);

  return mergeTasksForCalendarRange(
    rangeTasks,
    recurringTasks,
    rangeStart,
    rangeEnd,
  ) as TaskWithGroup[];
}

export async function getTasksByGroup(groupId: number): Promise<TaskWithGroup[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tasks")
    .select("*, groups ( main_category, sub_category, color_code, symbol )")
    .eq("group_id", groupId)
    .order("is_completed")
    .order("deadline", { ascending: false });

  if (error) {
    throw new Error(`tasks 조회 실패: ${error.message}`);
  }

  return (data ?? []) as TaskWithGroup[];
}

/** Option B: 마감일이 지났지만 미완료인 할 일 */
export async function getOverdueTasks(): Promise<TaskWithGroup[]> {
  const supabase = await createClient();
  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from("tasks")
    .select("*, groups ( main_category, sub_category, color_code, symbol )")
    .eq("is_completed", false)
    .lt("deadline", now)
    .order("deadline");

  if (error) {
    throw new Error(`overdue tasks 조회 실패: ${error.message}`);
  }

  return (data ?? []) as TaskWithGroup[];
}

export async function getRecurringIncompleteTasks(): Promise<TaskWithGroup[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tasks")
    .select("*, groups ( main_category, sub_category, color_code, symbol )")
    .eq("is_recurring", true)
    .eq("is_completed", false);

  if (error) {
    throw new Error(`반복 미완료 tasks 조회 실패: ${error.message}`);
  }

  return (data ?? []) as TaskWithGroup[];
}

export async function countActiveTasksBetween(start: Date, end: Date): Promise<number> {
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("tasks")
    .select("*", { count: "exact", head: true })
    .eq("is_completed", false)
    .gte("deadline", start.toISOString())
    .lt("deadline", end.toISOString());

  if (error) {
    throw new Error(`tasks count 실패: ${error.message}`);
  }

  return count ?? 0;
}

export async function createTask(input: {
  title: string;
  group_id: number;
  deadline: string;
  description?: string | null;
  recurrence?: TaskRecurrencePayload;
}): Promise<TaskWithGroup> {
  const supabase = await createClient();
  const recurrence = input.recurrence ?? {
    is_recurring: false,
    recurrence_type: null,
    recurrence_days: null,
    recurrence_date: null,
  };

  const { data, error } = await supabase
    .from("tasks")
    .insert({
      title: input.title.trim(),
      group_id: input.group_id,
      deadline: input.deadline,
      description: input.description ?? null,
      is_recurring: recurrence.is_recurring,
      recurrence_type: recurrence.recurrence_type,
      recurrence_days: recurrence.recurrence_days,
      recurrence_date: recurrence.recurrence_date,
    })
    .select("*, groups ( main_category, sub_category, color_code, symbol )")
    .single();

  if (error) {
    throw new Error(`할 일 추가 실패: ${error.message}`);
  }

  return data as TaskWithGroup;
}

export async function toggleTaskCompletion(
  taskId: number,
  isCompleted: boolean,
): Promise<void> {
  const supabase = await createClient();
  const payload: TaskUpdate = {
    is_completed: isCompleted,
    completed_at: isCompleted ? new Date().toISOString() : null,
  };
  const { error } = await supabase.from("tasks").update(payload).eq("id", taskId);

  if (error) {
    throw new Error(`task 업데이트 실패: ${error.message}`);
  }
}
