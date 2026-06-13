import { createClient } from "@/lib/supabase/server";
import type { GroupRow, MainCategory } from "@/types/app.types";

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

  return data ?? [];
}

export function groupByMainCategory(groups: GroupRow[]) {
  const map = new Map<MainCategory, GroupRow[]>();

  for (const group of groups) {
    const list = map.get(group.main_category) ?? [];
    list.push(group);
    map.set(group.main_category, list);
  }

  return map;
}
