import { NextResponse } from "next/server";
import { getDayRange, getTomorrowRange } from "@/lib/date/day-range";
import { countSchedulesBetween } from "@/lib/db/schedules";
import { countActiveTasksBetween } from "@/lib/db/tasks";

/**
 * Cron endpoint — 현재 DB 기준 일정/할 일 수를 집계합니다.
 * push_subscriptions 테이블 추가 후 Web Push 발송을 연결하세요.
 */
export async function GET(request: Request) {
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(request.url);
  const type = url.searchParams.get("type") ?? "morning";

  const range = type === "night" ? getTomorrowRange() : getDayRange();

  const [scheduleCount, taskCount] = await Promise.all([
    countSchedulesBetween(range.dayStart, range.dayEnd),
    countActiveTasksBetween(range.dayStart, range.dayEnd),
  ]);

  const summary =
    type === "night"
      ? `내일 일정 ${scheduleCount}건, 할 일 ${taskCount}건`
      : `오늘 일정 ${scheduleCount}건, 할 일 ${taskCount}건`;

  return NextResponse.json({
    type,
    scheduleCount,
    taskCount,
    summary,
    sent: 0,
    message: "push_subscriptions 테이블 미구성 — 푸시 발송 생략",
  });
}
