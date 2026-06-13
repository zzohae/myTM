import { createClient } from "@/lib/supabase/server";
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
