import type { GroupRow } from "@/types/app.types";
import { DEFAULT_MAIN_CATEGORIES } from "@/types/app.types";

export const CATEGORY_ADD_VALUE = "__add__" as const;

export type CategorySelection = string | typeof CATEGORY_ADD_VALUE;

export function isAddingMainCategory(
  mainSelection: CategorySelection,
): boolean {
  return mainSelection === CATEGORY_ADD_VALUE;
}

export function buildMainCategoryOptions(groups: GroupRow[]): string[] {
  const merged: string[] = [...DEFAULT_MAIN_CATEGORIES];
  for (const group of groups) {
    if (!merged.includes(group.main_category)) {
      merged.push(group.main_category);
    }
  }
  return merged;
}

export function buildSubCategoryOptions(
  groups: GroupRow[],
  mainCategory: string,
): string[] {
  const seen = new Set<string>();
  const ordered: string[] = [];

  for (const group of groups
    .filter((g) => g.main_category === mainCategory)
    .sort((a, b) => a.id - b.id)) {
    if (seen.has(group.sub_category)) continue;
    seen.add(group.sub_category);
    ordered.push(group.sub_category);
  }

  return ordered;
}

/** 새 대분류이거나 해당 대분류에 등록된 폴더가 없으면 소분류를 새로 입력해야 합니다. */
export function requiresNewSubCategory(
  isAddingMain: boolean,
  subOptions: string[],
): boolean {
  return isAddingMain || subOptions.length === 0;
}

export function pickDefaultSubSelection(
  subOptions: string[],
  current: CategorySelection,
): CategorySelection {
  if (subOptions.length === 0) return CATEGORY_ADD_VALUE;
  if (
    current &&
    current !== CATEGORY_ADD_VALUE &&
    subOptions.includes(current)
  ) {
    return current;
  }
  return subOptions[0];
}

export function defaultColorForMainCategory(mainCategory: string): string {
  const preset: Record<string, string> = {
    개인: "#3b82f6",
    학교: "#22c55e",
    회사: "#f97316",
  };
  return preset[mainCategory] ?? "#8b5cf6";
}
