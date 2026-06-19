import { createClient } from "@/lib/supabase/server";
import { defaultColorForMainCategory } from "@/lib/groups/category-options";
import type { GroupRow } from "@/types/app.types";

function withActiveDefault(groups: GroupRow[]): GroupRow[] {
  return groups.map((g) => ({
    ...g,
    is_active: g.is_active ?? true,
  }));
}

export async function getAllGroups(): Promise<GroupRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("groups")
    .select("*")
    .order("main_category")
    .order("sub_category");

  if (error) {
    throw new Error(`groups 조회 실패: ${error.message}`);
  }

  return withActiveDefault(data ?? []);
}

export async function getActiveGroups(): Promise<GroupRow[]> {
  const groups = await getAllGroups();
  return groups.filter((g) => g.is_active);
}

export async function createGroup(input: {
  main_category: string;
  sub_category: string;
  color_code?: string;
}): Promise<GroupRow> {
  const main = input.main_category.trim();
  const sub = input.sub_category.trim();

  if (!main || !sub) {
    throw new Error("대분류와 소분류를 입력해 주세요.");
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("groups")
    .insert({
      main_category: main,
      sub_category: sub,
      color_code: input.color_code ?? defaultColorForMainCategory(main),
      is_active: true,
    })
    .select()
    .single();

  if (error) {
    throw new Error(`폴더 추가 실패: ${error.message}`);
  }

  return { ...data, is_active: data.is_active ?? true };
}

export async function findOrCreateGroup(
  main_category: string,
  sub_category: string,
): Promise<GroupRow> {
  const main = main_category.trim();
  const sub = sub_category.trim();
  const groups = await getAllGroups();
  const existing = groups.find(
    (g) => g.main_category === main && g.sub_category === sub,
  );
  if (existing) return existing;
  return createGroup({ main_category: main, sub_category: sub });
}

export async function updateGroup(
  groupId: number,
  input: { sub_category: string; color_code: string },
): Promise<GroupRow> {
  const sub = input.sub_category.trim();
  if (!sub) {
    throw new Error("폴더 이름을 입력해 주세요.");
  }

  const supabase = await createClient();
  const { data, error } = await supabase
    .from("groups")
    .update({
      sub_category: sub,
      color_code: input.color_code,
    })
    .eq("id", groupId)
    .select()
    .single();

  if (error) {
    throw new Error(`폴더 수정 실패: ${error.message}`);
  }

  return { ...data, is_active: data.is_active ?? true };
}

export async function archiveGroup(groupId: number): Promise<GroupRow> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("groups")
    .update({ is_active: false })
    .eq("id", groupId)
    .select()
    .single();

  if (error) {
    throw new Error(`폴더 종료 실패: ${error.message}`);
  }

  return { ...data, is_active: data.is_active ?? false };
}

export async function deleteGroupWithContents(groupId: number): Promise<void> {
  const supabase = await createClient();

  const { error: tasksError } = await supabase
    .from("tasks")
    .delete()
    .eq("group_id", groupId);
  if (tasksError) {
    throw new Error(`할 일 삭제 실패: ${tasksError.message}`);
  }

  const { error: schedulesError } = await supabase
    .from("schedules")
    .delete()
    .eq("group_id", groupId);
  if (schedulesError) {
    throw new Error(`일정 삭제 실패: ${schedulesError.message}`);
  }

  const { error: groupError } = await supabase
    .from("groups")
    .delete()
    .eq("id", groupId);
  if (groupError) {
    throw new Error(`폴더 삭제 실패: ${groupError.message}`);
  }
}

export function groupByMainCategory(groups: GroupRow[]) {
  const map = new Map<string, GroupRow[]>();

  for (const group of groups) {
    const list = map.get(group.main_category) ?? [];
    list.push(group);
    map.set(group.main_category, list);
  }

  return map;
}
