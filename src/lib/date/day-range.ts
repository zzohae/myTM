/** KST(UTC+9) 기준 해당 날짜의 00:00 ~ 다음날 00:00 UTC 범위 */
export function getDayRange(date: Date = new Date()) {
  const kstOffsetMs = 9 * 60 * 60 * 1000;
  const kst = new Date(date.getTime() + kstOffsetMs);

  const year = kst.getUTCFullYear();
  const month = kst.getUTCMonth();
  const day = kst.getUTCDate();

  const dayStartKst = new Date(Date.UTC(year, month, day, 0, 0, 0, 0));
  const dayEndKst = new Date(Date.UTC(year, month, day + 1, 0, 0, 0, 0));

  const dayStart = new Date(dayStartKst.getTime() - kstOffsetMs);
  const dayEnd = new Date(dayEndKst.getTime() - kstOffsetMs);

  return { dayStart, dayEnd, label: formatKstDate(dayStartKst) };
}

export function getTomorrowRange() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return getDayRange(tomorrow);
}

function formatKstDate(date: Date) {
  return date.toLocaleDateString("ko-KR", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
    timeZone: "UTC",
  });
}

export function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString("ko-KR", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}
