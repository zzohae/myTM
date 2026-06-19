"use client";

import { PlusIcon } from "@/components/icons/PlusIcon";
import {
  defaultRecurrenceMonthDay,
  defaultRecurrenceWeekdays,
  isRecurrenceFormValid,
  TaskRecurrenceFields,
} from "@/components/tasks/TaskRecurrenceFields";
import {
  buildMainCategoryOptions,
  buildSubCategoryOptions,
  CATEGORY_ADD_VALUE,
  isAddingMainCategory,
  pickDefaultSubSelection,
  requiresNewSubCategory,
  type CategorySelection,
} from "@/lib/groups/category-options";
import { DEFAULT_MAIN_CATEGORIES } from "@/types/app.types";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useState } from "react";
import { buildRecurrencePayload } from "@/lib/tasks/recurrence-input";
import type { GroupRow, RecurrenceType } from "@/types/app.types";

type AddType = "task" | "schedule";

function defaultDateTimeLocal(offsetHours = 0) {
  const d = new Date();
  d.setMinutes(0, 0, 0);
  d.setHours(d.getHours() + offsetHours);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

function toIsoFromLocalInput(value: string) {
  return new Date(value).toISOString();
}

function splitDateTimeLocal(value: string) {
  const [date = "", time = "00:00"] = value.split("T");
  return { date, time };
}

function joinDateTimeLocal(date: string, time: string) {
  return `${date}T${time}`;
}

const modalPanelClassName =
  "flex max-h-[min(92dvh,640px)] w-[min(100%,28rem)] min-w-0 flex-col rounded-2xl bg-white text-zinc-900 shadow-xl [color-scheme:light]";
const fieldClassName =
  "add-modal-field mt-1 box-border w-full min-w-0 max-w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-400";
const dateTimeInputClassName =
  "add-modal-picker add-modal-field mt-1 box-border w-full min-w-0 max-w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-400";
const fieldAddonInputClassName =
  "add-modal-field box-border w-full min-w-0 max-w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-400";

function DateTimeFieldGroup({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  const { date, time } = splitDateTimeLocal(value);

  return (
    <div className="min-w-0">
      <span className="text-xs font-medium text-zinc-500">{label}</span>
      <div className="mt-1 space-y-2">
        <label className="block min-w-0">
          <span className="text-[11px] font-medium text-zinc-400">날짜</span>
          <input
            type="date"
            value={date}
            onChange={(e) => onChange(joinDateTimeLocal(e.target.value, time))}
            className={dateTimeInputClassName}
          />
        </label>
        <label className="block min-w-0">
          <span className="text-[11px] font-medium text-zinc-400">시간</span>
          <input
            type="time"
            value={time}
            onChange={(e) => onChange(joinDateTimeLocal(date, e.target.value))}
            className={dateTimeInputClassName}
          />
        </label>
      </div>
    </div>
  );
}

export function AddItemButton() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [addType, setAddType] = useState<AddType>("task");
  const [groups, setGroups] = useState<GroupRow[]>([]);
  const [loadingGroups, setLoadingGroups] = useState(false);
  const [saving, setSaving] = useState(false);

  const [title, setTitle] = useState("");
  const [mainSelection, setMainSelection] = useState<CategorySelection>(
    DEFAULT_MAIN_CATEGORIES[0],
  );
  const [newMainCategory, setNewMainCategory] = useState("");
  const [subSelection, setSubSelection] = useState<CategorySelection>("");
  const [newSubCategory, setNewSubCategory] = useState("");
  const [deadline, setDeadline] = useState(defaultDateTimeLocal(1));
  const [startTime, setStartTime] = useState(defaultDateTimeLocal(1));
  const [endTime, setEndTime] = useState(defaultDateTimeLocal(2));
  const [isRecurring, setIsRecurring] = useState(false);
  const [recurrenceType, setRecurrenceType] = useState<RecurrenceType>("daily");
  const [recurrenceWeekdays, setRecurrenceWeekdays] = useState<number[]>(() =>
    defaultRecurrenceWeekdays(defaultDateTimeLocal(1)),
  );
  const [recurrenceMonthDay, setRecurrenceMonthDay] = useState(() =>
    defaultRecurrenceMonthDay(defaultDateTimeLocal(1)),
  );

  const mainOptions = useMemo(() => buildMainCategoryOptions(groups), [groups]);

  const isAddingMain = isAddingMainCategory(mainSelection);

  const resolvedMainCategory = useMemo(() => {
    if (isAddingMain) return newMainCategory.trim();
    return mainSelection;
  }, [isAddingMain, mainSelection, newMainCategory]);

  const subOptions = useMemo(() => {
    if (isAddingMain || !resolvedMainCategory) return [];
    return buildSubCategoryOptions(groups, resolvedMainCategory);
  }, [groups, resolvedMainCategory, isAddingMain]);

  const needsNewSub = requiresNewSubCategory(isAddingMain, subOptions);

  const resolvedSubCategory = useMemo(() => {
    if (needsNewSub || subSelection === CATEGORY_ADD_VALUE) {
      return newSubCategory.trim();
    }
    return subSelection;
  }, [needsNewSub, subSelection, newSubCategory]);

  const resetForm = useCallback(() => {
    setAddType("task");
    setTitle("");
    setMainSelection(DEFAULT_MAIN_CATEGORIES[0]);
    setNewMainCategory("");
    setSubSelection("");
    setNewSubCategory("");
    setDeadline(defaultDateTimeLocal(1));
    setStartTime(defaultDateTimeLocal(1));
    setEndTime(defaultDateTimeLocal(2));
    setIsRecurring(false);
    setRecurrenceType("daily");
    setRecurrenceWeekdays(defaultRecurrenceWeekdays(defaultDateTimeLocal(1)));
    setRecurrenceMonthDay(defaultRecurrenceMonthDay(defaultDateTimeLocal(1)));
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    resetForm();
  }, [resetForm]);

  const loadGroups = useCallback(async () => {
    setLoadingGroups(true);
    try {
      const response = await fetch("/api/groups?activeOnly=1");
      const data = (await response.json()) as { groups?: GroupRow[] };
      setGroups(data.groups ?? []);
    } finally {
      setLoadingGroups(false);
    }
  }, []);

  useEffect(() => {
    if (!open) return;
    void loadGroups();
  }, [open, loadGroups]);

  useEffect(() => {
    if (!open || !resolvedMainCategory) return;

    if (needsNewSub) {
      setSubSelection(CATEGORY_ADD_VALUE);
      return;
    }

    setSubSelection((current) => pickDefaultSubSelection(subOptions, current));
  }, [open, resolvedMainCategory, subOptions, needsNewSub]);

  const resolveGroupId = useCallback(async (): Promise<number> => {
    const main = resolvedMainCategory;
    const sub = resolvedSubCategory;

    if (!main) {
      throw new Error("대분류를 선택하거나 입력해 주세요.");
    }
    if (!sub) {
      throw new Error("소분류를 선택하거나 입력해 주세요.");
    }

    const existing = groups.find(
      (g) => g.main_category === main && g.sub_category === sub,
    );
    if (existing) return existing.id;

    const response = await fetch("/api/groups", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        main_category: main,
        sub_category: sub,
      }),
    });

    if (!response.ok) {
      const payload = (await response.json()) as { error?: string };
      throw new Error(payload.error ?? "폴더 추가에 실패했습니다.");
    }

    const payload = (await response.json()) as { group: GroupRow };
    setGroups((prev) => {
      if (prev.some((g) => g.id === payload.group.id)) return prev;
      return [...prev, payload.group];
    });
    return payload.group.id;
  }, [groups, resolvedMainCategory, resolvedSubCategory]);

  const canSubmit =
    title.trim().length > 0 &&
    resolvedMainCategory.length > 0 &&
    resolvedSubCategory.length > 0 &&
    isRecurrenceFormValid(isRecurring, recurrenceType, recurrenceWeekdays);

  const showMainAddInput = isAddingMain;
  const showSubAddInput = !needsNewSub && subSelection === CATEGORY_ADD_VALUE;
  const reserveFolderAddonRow = showMainAddInput || showSubAddInput;
  const folderAddonClassName = reserveFolderAddonRow
    ? "mt-1 min-h-[42px] w-full"
    : "mt-1 w-full";

  const handleSubmit = useCallback(async () => {
    const trimmed = title.trim();
    if (!trimmed || !canSubmit) return;

    setSaving(true);
    try {
      const groupId = await resolveGroupId();

      if (addType === "task") {
        const recurrence = buildRecurrencePayload({
          isRecurring,
          recurrenceType,
          recurrenceWeekdays,
          recurrenceMonthDay,
        });

        const response = await fetch("/api/tasks", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: trimmed,
            group_id: groupId,
            deadline: toIsoFromLocalInput(deadline),
            is_recurring: recurrence.is_recurring,
            recurrence_type: recurrence.recurrence_type,
            recurrence_days: recurrence.recurrence_days,
            recurrence_date: recurrence.recurrence_date,
          }),
        });
        if (!response.ok) {
          const payload = (await response.json()) as { error?: string };
          throw new Error(payload.error ?? "할 일 추가에 실패했습니다.");
        }
      } else {
        const startIso = toIsoFromLocalInput(startTime);
        const endIso = toIsoFromLocalInput(endTime);
        if (new Date(endIso) <= new Date(startIso)) {
          throw new Error("종료 시간은 시작 시간보다 뒤여야 합니다.");
        }

        const response = await fetch("/api/schedules", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: trimmed,
            group_id: groupId,
            start_time: startIso,
            end_time: endIso,
          }),
        });
        if (!response.ok) {
          const payload = (await response.json()) as { error?: string };
          throw new Error(payload.error ?? "일정 추가에 실패했습니다.");
        }
      }

      close();
      router.refresh();
    } catch (error) {
      alert(error instanceof Error ? error.message : "저장에 실패했습니다.");
    } finally {
      setSaving(false);
    }
  }, [
    addType,
    title,
    canSubmit,
    resolveGroupId,
    deadline,
    startTime,
    endTime,
    isRecurring,
    recurrenceType,
    recurrenceWeekdays,
    recurrenceMonthDay,
    close,
    router,
  ]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="theme-accent-bg flex size-9 shrink-0 items-center justify-center rounded-lg hover:opacity-90"
        aria-label="할 일/일정 추가"
      >
        <PlusIcon className="size-5" />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-4 sm:items-center"
          onClick={close}
          role="presentation"
        >
          <div
            className={modalPanelClassName}
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-item-title"
          >
            <div className="shrink-0 px-5 pt-5">
            <h2 id="add-item-title" className="text-base font-semibold text-zinc-900">
              할 일/일정 추가
            </h2>

            <div className="mt-4 flex gap-2">
              {(["task", "schedule"] as AddType[]).map((type) => (
                <button
                  key={type}
                  type="button"
                  onClick={() => setAddType(type)}
                  className={`rounded-lg px-3 py-1.5 text-sm font-medium ${
                    addType === type
                      ? "bg-zinc-900 text-white"
                      : "bg-zinc-100 text-zinc-600 hover:bg-zinc-200"
                  }`}
                >
                  {type === "task" ? "할 일" : "일정"}
                </button>
              ))}
            </div>
            </div>

            <div className="min-h-0 min-w-0 flex-1 overflow-y-auto overscroll-contain px-5 py-4">
            {loadingGroups ? (
              <p className="text-sm text-zinc-500">불러오는 중…</p>
            ) : (
              <div className="min-w-0 space-y-3">
                <label className="block min-w-0">
                  <span className="text-xs font-medium text-zinc-500">제목</span>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className={fieldClassName}
                    placeholder={addType === "task" ? "할 일 제목" : "일정 제목"}
                  />
                </label>

                <div className="min-w-0">
                  <span className="text-xs font-medium text-zinc-500">폴더 선택</span>
                  <div className="mt-1 grid min-w-0 grid-cols-2 gap-2">
                    <div className="min-w-0">
                      <span className="text-[11px] font-medium text-zinc-400">대분류</span>
                      <select
                        value={mainSelection}
                        onChange={(e) => {
                          const value = e.target.value as CategorySelection;
                          setMainSelection(value);
                          setNewSubCategory("");
                        }}
                        className={fieldClassName}
                      >
                        {mainOptions.map((category) => (
                          <option key={category} value={category}>
                            {category}
                          </option>
                        ))}
                        <option value={CATEGORY_ADD_VALUE}>추가</option>
                      </select>
                      <div className={folderAddonClassName}>
                        {showMainAddInput && (
                          <input
                            type="text"
                            value={newMainCategory}
                            onChange={(e) => setNewMainCategory(e.target.value)}
                            className={fieldAddonInputClassName}
                            placeholder="새 대분류"
                          />
                        )}
                      </div>
                    </div>

                    <div className="min-w-0">
                      <span className="text-[11px] font-medium text-zinc-400">소분류</span>
                      {needsNewSub ? (
                        <input
                          type="text"
                          value={newSubCategory}
                          onChange={(e) => setNewSubCategory(e.target.value)}
                          disabled={!resolvedMainCategory}
                          className={`${fieldClassName} disabled:cursor-not-allowed disabled:bg-zinc-50 disabled:text-zinc-400`}
                          placeholder="새 소분류"
                        />
                      ) : (
                        <>
                          <select
                            value={subSelection}
                            onChange={(e) =>
                              setSubSelection(e.target.value as CategorySelection)
                            }
                            className={fieldClassName}
                          >
                            {subOptions.map((category) => (
                              <option key={category} value={category}>
                                {category}
                              </option>
                            ))}
                            <option value={CATEGORY_ADD_VALUE}>추가</option>
                          </select>
                          <div className={folderAddonClassName}>
                            {showSubAddInput && (
                              <input
                                type="text"
                                value={newSubCategory}
                                onChange={(e) => setNewSubCategory(e.target.value)}
                                className={fieldAddonInputClassName}
                                placeholder="새 소분류"
                              />
                            )}
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>

                {addType === "task" ? (
                  <>
                    <DateTimeFieldGroup
                      label="마감"
                      value={deadline}
                      onChange={(value) => {
                        setDeadline(value);
                        setRecurrenceWeekdays(defaultRecurrenceWeekdays(value));
                        setRecurrenceMonthDay(defaultRecurrenceMonthDay(value));
                      }}
                    />
                    <TaskRecurrenceFields
                      deadline={deadline}
                      isRecurring={isRecurring}
                      onRecurringChange={setIsRecurring}
                      recurrenceType={recurrenceType}
                      onRecurrenceTypeChange={setRecurrenceType}
                      recurrenceWeekdays={recurrenceWeekdays}
                      onRecurrenceWeekdaysChange={setRecurrenceWeekdays}
                      recurrenceMonthDay={recurrenceMonthDay}
                      onRecurrenceMonthDayChange={setRecurrenceMonthDay}
                    />
                  </>
                ) : (
                  <>
                    <DateTimeFieldGroup
                      label="시작"
                      value={startTime}
                      onChange={setStartTime}
                    />
                    <DateTimeFieldGroup
                      label="종료"
                      value={endTime}
                      onChange={setEndTime}
                    />
                  </>
                )}
              </div>
            )}
            </div>

            <div className="shrink-0 flex justify-end gap-2 border-t border-zinc-100 px-5 py-4">
              <button
                type="button"
                onClick={close}
                disabled={saving}
                className="rounded-lg px-3 py-2 text-sm font-medium text-zinc-500 hover:text-zinc-800 disabled:opacity-50"
              >
                취소
              </button>
              <button
                type="button"
                onClick={handleSubmit}
                disabled={saving || loadingGroups || !canSubmit}
                className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50"
              >
                {saving ? "저장 중…" : "저장"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
