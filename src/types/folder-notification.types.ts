export type FolderNotifyMode = "day_start" | "before_sleep" | "before_schedule";

export interface FolderNotificationSettings {
  mode: FolderNotifyMode;
  /** 일정 전 모드일 때만 사용 */
  minutesBefore: number;
}

export const FOLDER_NOTIFICATION_STORAGE_KEY = "mh-folder-notifications";

export const DEFAULT_FOLDER_NOTIFICATION: FolderNotificationSettings = {
  mode: "before_schedule",
  minutesBefore: 30,
};

export const FOLDER_NOTIFY_MODE_OPTIONS: ReadonlyArray<{
  value: FolderNotifyMode;
  label: string;
}> = [
  { value: "day_start", label: "하루의 시작" },
  { value: "before_sleep", label: "자기 전" },
  { value: "before_schedule", label: "일정 전" },
];
