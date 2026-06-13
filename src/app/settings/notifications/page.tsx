import { MAIN_CATEGORY_LABELS, MAIN_CATEGORY_ORDER } from "@/types/app.types";

export default function NotificationSettingsPage() {
  return (
    <main className="mx-auto max-w-2xl space-y-8 p-6">
      <header>
        <h1 className="text-2xl font-bold text-zinc-900">알림 설정</h1>
        <p className="mt-2 text-zinc-600">
          카테고리별 기본 알림 시간. 브리핑 23:30 / 06:40 (KST).
        </p>
      </header>

      <section className="space-y-4 rounded-xl border border-zinc-200 bg-white p-6 shadow-sm">
        <h2 className="text-lg font-semibold text-zinc-900">Web Push</h2>
        <p className="text-sm text-zinc-600">
          현재 DB에 <code className="text-zinc-800">push_subscriptions</code> 테이블이
          없어 푸시 구독은 비활성화되어 있습니다.
        </p>
      </section>

      <section className="space-y-3 text-sm text-zinc-600">
        <h2 className="text-base font-semibold text-zinc-900">
          카테고리 기본 알림 (목표)
        </h2>
        <ul className="list-inside list-disc space-y-1">
          {MAIN_CATEGORY_ORDER.map((category) => (
            <li key={category}>
              {category} — {MAIN_CATEGORY_LABELS[category].notifyMinutes}분 전
            </li>
          ))}
        </ul>
      </section>
    </main>
  );
}
