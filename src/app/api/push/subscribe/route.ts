import { NextResponse } from "next/server";

/** push_subscriptions 테이블 추가 전까지 비활성 */
export async function POST() {
  return NextResponse.json(
    {
      error: "push_subscriptions 테이블이 없습니다. SQL Editor에서 테이블 추가 후 사용하세요.",
    },
    { status: 503 },
  );
}
