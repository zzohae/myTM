import {
  formatNotificationClock,
  loadNotificationTimes,
} from "@/lib/notifications/times-storage";
import {
  DEFAULT_FOLDER_NOTIFICATION,
  FOLDER_NOTIFICATION_STORAGE_KEY,
  type FolderNotificationSettings,
} from "@/types/folder-notification.types";
import type { NotificationTimes } from "@/types/notification-times.types";
type StoredMap = Record<string, FolderNotificationSettings>;

function normalizeSettings(
  value: Partial<FolderNotificationSettings> | undefined,
): FolderNotificationSettings {
  const mode = value?.mode ?? DEFAULT_FOLDER_NOTIFICATION.mode;
  const minutesBefore = Number.isFinite(value?.minutesBefore)
    ? Math.max(1, Math.min(24 * 60, Math.round(value!.minutesBefore!)))
    : DEFAULT_FOLDER_NOTIFICATION.minutesBefore;

  return { mode, minutesBefore };
}

function readAll(): StoredMap {
  if (typeof window === "undefined") return {};

  try {
    const raw = localStorage.getItem(FOLDER_NOTIFICATION_STORAGE_KEY);
    if (!raw) return {};

    const parsed = JSON.parse(raw) as StoredMap;
    const normalized: StoredMap = {};

    for (const [groupId, settings] of Object.entries(parsed)) {
      normalized[groupId] = normalizeSettings(settings);
    }

    return normalized;
  } catch {
    return {};
  }
}

export function loadFolderNotificationSettings(
  groupId: number,
): FolderNotificationSettings {
  const stored = readAll()[String(groupId)];
  return normalizeSettings(stored);
}

export function saveFolderNotificationSettings(
  groupId: number,
  settings: FolderNotificationSettings,
): FolderNotificationSettings {
  const normalized = normalizeSettings(settings);
  const all = readAll();
  all[String(groupId)] = normalized;
  localStorage.setItem(FOLDER_NOTIFICATION_STORAGE_KEY, JSON.stringify(all));
  return normalized;
}

export function formatFolderNotificationSummary(
  settings: FolderNotificationSettings,
  times: NotificationTimes = loadNotificationTimes(),
): string {
  switch (settings.mode) {
    case "day_start":
      return `하루의 시작 ${formatNotificationClock(times.dayStartHour, times.dayStartMinute)}`;
    case "before_sleep":
      return `자기 전 ${formatNotificationClock(times.beforeSleepHour, times.beforeSleepMinute)}`;
    case "before_schedule":
      return `일정 ${settings.minutesBefore}분 전`;
  }
}