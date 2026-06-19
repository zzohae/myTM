import {
  DEFAULT_NOTIFICATION_TIMES,
  NOTIFICATION_TIMES_STORAGE_KEY,
  type NotificationTimes,
} from "@/types/notification-times.types";

function clampHour(hour: number) {
  return Math.max(0, Math.min(23, Math.round(hour)));
}

function clampMinute(minute: number) {
  return Math.max(0, Math.min(59, Math.round(minute)));
}

export function normalizeNotificationTimes(
  value: Partial<NotificationTimes> | undefined,
): NotificationTimes {
  return {
    dayStartHour: clampHour(value?.dayStartHour ?? DEFAULT_NOTIFICATION_TIMES.dayStartHour),
    dayStartMinute: clampMinute(
      value?.dayStartMinute ?? DEFAULT_NOTIFICATION_TIMES.dayStartMinute,
    ),
    beforeSleepHour: clampHour(
      value?.beforeSleepHour ?? DEFAULT_NOTIFICATION_TIMES.beforeSleepHour,
    ),
    beforeSleepMinute: clampMinute(
      value?.beforeSleepMinute ?? DEFAULT_NOTIFICATION_TIMES.beforeSleepMinute,
    ),
  };
}

export function loadNotificationTimes(): NotificationTimes {
  if (typeof window === "undefined") return DEFAULT_NOTIFICATION_TIMES;

  try {
    const raw = localStorage.getItem(NOTIFICATION_TIMES_STORAGE_KEY);
    if (!raw) return DEFAULT_NOTIFICATION_TIMES;
    return normalizeNotificationTimes(JSON.parse(raw) as Partial<NotificationTimes>);
  } catch {
    return DEFAULT_NOTIFICATION_TIMES;
  }
}

export function saveNotificationTimes(times: NotificationTimes): NotificationTimes {
  const normalized = normalizeNotificationTimes(times);
  localStorage.setItem(NOTIFICATION_TIMES_STORAGE_KEY, JSON.stringify(normalized));
  window.dispatchEvent(new CustomEvent("notification-times-updated"));
  return normalized;
}

export function formatNotificationClock(hour: number, minute: number): string {
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

export function toTimeInputValue(hour: number, minute: number): string {
  return formatNotificationClock(hour, minute);
}

export function fromTimeInputValue(value: string): { hour: number; minute: number } {
  const [h, m] = value.split(":").map((part) => Number.parseInt(part, 10));
  return {
    hour: clampHour(Number.isFinite(h) ? h : 0),
    minute: clampMinute(Number.isFinite(m) ? m : 0),
  };
}
