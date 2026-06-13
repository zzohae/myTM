import Link from "next/link";
import { GroupSection } from "@/components/groups/GroupSection";
import { getAllGroups, groupByMainCategory } from "@/lib/db/groups";
import { MAIN_CATEGORY_ORDER } from "@/types/app.types";

export default async function HomePage() {
  const groups = await getAllGroups();
  const grouped = groupByMainCategory(groups);

  return (
    <main className="mx-auto flex min-h-dvh max-w-5xl flex-col gap-8 p-6">
      <header className="space-y-2">
        <p className="text-sm font-medium uppercase tracking-widest text-zinc-500">
          PWA · Hybrid Schedule & Task Manager
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-zinc-900">
          zzoTask Manager
        </h1>
        <p className="max-w-2xl text-zinc-600">
          {groups.length}개 그룹 · Supabase 연동됨
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-3">
        {MAIN_CATEGORY_ORDER.map((category) => (
          <GroupSection
            key={category}
            category={category}
            groups={grouped.get(category) ?? []}
          />
        ))}
      </section>

      <nav className="flex flex-wrap gap-3">
        <Link
          href="/calendar"
          className="rounded-lg bg-zinc-900 px-4 py-2 text-sm font-semibold text-white"
        >
          오늘 일정 보기
        </Link>
        <Link
          href="/settings/notifications"
          className="rounded-lg border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-800"
        >
          알림 설정
        </Link>
      </nav>
    </main>
  );
}
