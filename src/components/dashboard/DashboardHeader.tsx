import Link from "next/link";

export function DashboardHeader() {
  return (
    <header className="mb-6 flex items-center justify-between">
      <div>
        <h1 className="text-lg font-semibold tracking-tight text-zinc-900">
          뭐해야됨
        </h1>
      </div>
      <Link
        href="/settings/notifications"
        className="text-xs font-medium text-zinc-500 hover:text-zinc-800"
      >
        알림 설정
      </Link>
    </header>
  );
}
