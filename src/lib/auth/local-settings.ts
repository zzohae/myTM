import { FOLDER_NOTIFICATION_STORAGE_KEY } from "@/types/folder-notification.types";
import { NOTIFICATION_TIMES_STORAGE_KEY } from "@/types/notification-times.types";
import { THEME_STORAGE_KEY } from "@/types/theme.types";

export function clearLocalAppSettings(): void {
  if (typeof window === "undefined") return;

  localStorage.removeItem(THEME_STORAGE_KEY);
  localStorage.removeItem(NOTIFICATION_TIMES_STORAGE_KEY);
  localStorage.removeItem(FOLDER_NOTIFICATION_STORAGE_KEY);
}
