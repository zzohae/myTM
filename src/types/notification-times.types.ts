export interface NotificationTimes {
  dayStartHour: number;
  dayStartMinute: number;
  beforeSleepHour: number;
  beforeSleepMinute: number;
}

export const NOTIFICATION_TIMES_STORAGE_KEY = "mh-notification-times";

export const DEFAULT_NOTIFICATION_TIMES: NotificationTimes = {
  dayStartHour: 6,
  dayStartMinute: 40,
  beforeSleepHour: 23,
  beforeSleepMinute: 30,
};
