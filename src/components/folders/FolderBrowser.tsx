"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { FolderAccordion, FolderSidebar } from "@/components/folders/FolderAccordion";
import { FolderNotificationModal } from "@/components/folders/FolderNotificationModal";
import { BellIcon } from "@/components/icons/BellIcon";
import { ScheduleRow } from "@/components/schedules/ScheduleRow";
import { TaskRow } from "@/components/tasks/TaskRow";
import { buildMainCategoryOptions } from "@/lib/groups/category-options";
import { formatDayLabel, toKstDate } from "@/lib/date/calendar";
import {
  formatFolderNotificationSummary,
  loadFolderNotificationSettings,
  saveFolderNotificationSettings,
} from "@/lib/notifications/folder-settings";
import { loadNotificationTimes } from "@/lib/notifications/times-storage";
import {
  DEFAULT_FOLDER_NOTIFICATION,
  type FolderNotificationSettings,
} from "@/types/folder-notification.types";
import type { GroupRow, ScheduleWithGroup, TaskWithGroup } from "@/types/app.types";

interface FolderBrowserProps {
  groups: GroupRow[];
  selectedGroupId: number | null;
  schedules: ScheduleWithGroup[];
  tasks: TaskWithGroup[];
}

function formatScheduleDate(iso: string) {
  return formatDayLabel(toKstDate(new Date(iso)));
}

function formatTaskDeadline(iso: string) {
  return formatDayLabel(toKstDate(new Date(iso)));
}

export function FolderBrowser({
  groups,
  selectedGroupId,
  schedules,
  tasks,
}: FolderBrowserProps) {
  const router = useRouter();
  const selectedGroup = groups.find((g) => g.id === selectedGroupId) ?? null;
  const [notificationOpen, setNotificationOpen] = useState(false);
  const [notificationSettings, setNotificationSettings] =
    useState<FolderNotificationSettings>(DEFAULT_FOLDER_NOTIFICATION);
  const [folderExpanded, setFolderExpanded] = useState(false);
  const [, setNotificationTimesVersion] = useState(0);

  useEffect(() => {
    const handleTimesUpdated = () => setNotificationTimesVersion((v) => v + 1);
    window.addEventListener("notification-times-updated", handleTimesUpdated);
    return () =>
      window.removeEventListener("notification-times-updated", handleTimesUpdated);
  }, []);

  useEffect(() => {
    if (!selectedGroupId) return;
    setNotificationSettings(loadFolderNotificationSettings(selectedGroupId));
  }, [selectedGroupId]);

  const handleSaveNotification = useCallback(
    (settings: FolderNotificationSettings) => {
      if (!selectedGroupId) return;
      const saved = saveFolderNotificationSettings(selectedGroupId, settings);
      setNotificationSettings(saved);
    },
    [selectedGroupId],
  );

  const grouped = buildMainCategoryOptions(groups)
    .map((category) => ({
      category,
      items: groups.filter((g) => g.main_category === category),
    }))
    .filter((section) => section.items.length > 0);

  function handleSelectGroup(groupId: number) {
    router.push(`/folders?group=${groupId}`);
    setFolderExpanded(false);
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[240px_minmax(0,1fr)]">
      <FolderAccordion
        grouped={grouped}
        selectedGroup={selectedGroup}
        selectedGroupId={selectedGroupId}
        expanded={folderExpanded}
        onToggle={() => setFolderExpanded((v) => !v)}
        onSelectGroup={handleSelectGroup}
      />

      <FolderSidebar
        grouped={grouped}
        selectedGroupId={selectedGroupId}
        onSelectGroup={handleSelectGroup}
      />

      <section className="rounded-2xl border border-zinc-200/80 bg-white p-5 shadow-sm">
        {!selectedGroup ? (
          <p className="py-16 text-center text-sm text-zinc-400">
            폴더를 선택해 주세요.
          </p>
        ) : (
          <>
            <header className="border-b border-zinc-100 pb-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span
                      className="size-3 shrink-0 rounded-full"
                      style={{ backgroundColor: selectedGroup.color_code }}
                      aria-hidden="true"
                    />
                    <h2 className="truncate text-lg font-semibold text-zinc-900">
                      {selectedGroup.sub_category}
                      {!selectedGroup.is_active && (
                        <span className="ml-2 text-sm font-normal text-zinc-400">종료</span>
                      )}
                    </h2>
                  </div>
                  <p className="mt-1 text-xs text-zinc-500">
                    {selectedGroup.main_category} · 일정 {schedules.length} · 할 일{" "}
                    {tasks.length} ·{" "}
                    {formatFolderNotificationSummary(
                      notificationSettings,
                      loadNotificationTimes(),
                    )}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setNotificationOpen(true)}
                  className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-zinc-200/80 text-zinc-500 hover:bg-zinc-50 hover:text-zinc-800"
                  aria-label="알림 설정"
                >
                  <BellIcon className="size-5" />
                </button>
              </div>
            </header>

            <FolderNotificationModal
              open={notificationOpen}
              groupLabel={`${selectedGroup.main_category} / ${selectedGroup.sub_category}`}
              settings={notificationSettings}
              onClose={() => setNotificationOpen(false)}
              onSave={handleSaveNotification}
            />

            <div className="mt-5 grid gap-8 md:grid-cols-2">
              <div>
                <h3 className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
                  일정
                </h3>
                <ul className="mt-3 space-y-2">
                  {schedules.length === 0 ? (
                    <li className="py-6 text-center text-sm text-zinc-400">
                      이 폴더에 일정이 없습니다.
                    </li>
                  ) : (
                    schedules.map((schedule) => (
                      <li
                        key={schedule.id}
                        className="rounded-lg border border-zinc-100 bg-zinc-50/50 px-3 py-2"
                      >
                        <p className="mb-1 text-[10px] font-medium text-zinc-400">
                          {formatScheduleDate(schedule.start_time)}
                        </p>
                        <ScheduleRow schedule={schedule} showCategory={false} />
                      </li>
                    ))
                  )}
                </ul>
              </div>

              <div>
                <h3 className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
                  할 일
                </h3>
                <ul className="mt-3 space-y-2">
                  {tasks.length === 0 ? (
                    <li className="py-6 text-center text-sm text-zinc-400">
                      이 폴더에 할 일이 없습니다.
                    </li>
                  ) : (
                    tasks.map((task) => (
                      <li
                        key={task.id}
                        className="rounded-lg border border-zinc-100 px-2 py-1"
                      >
                        <TaskRow task={task} showCategory={false} />
                        <p className="ml-6 text-[10px] text-zinc-400">
                          마감 {formatTaskDeadline(task.deadline)}
                        </p>
                      </li>
                    ))
                  )}
                </ul>
              </div>
            </div>
          </>
        )}
      </section>
    </div>
  );
}
