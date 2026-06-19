"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { clearLocalAppSettings } from "@/lib/auth/local-settings";
import { createClient } from "@/lib/supabase/client";

export function AccountSettingsPanel() {
  const router = useRouter();
  const [username, setUsername] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    void (async () => {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      const name =
        typeof user?.user_metadata?.username === "string"
          ? user.user_metadata.username
          : null;
      setUsername(name);
    })();
  }, []);

  const handleLogout = useCallback(async () => {
    setLoggingOut(true);
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.replace("/login");
      router.refresh();
    } finally {
      setLoggingOut(false);
    }
  }, [router]);

  const handleDeleteAll = useCallback(async () => {
    const confirmed = window.confirm(
      "일정·할 일·폴더·메모와 계정을 모두 삭제합니다.\n이 작업은 되돌릴 수 없습니다. 계속할까요?",
    );
    if (!confirmed) return;

    const typed = window.prompt('삭제하려면 "삭제"를 입력하세요.');
    if (typed !== "삭제") return;

    setDeleting(true);
    try {
      const response = await fetch("/api/account", { method: "DELETE" });
      const payload = (await response.json()) as { error?: string };

      if (!response.ok) {
        throw new Error(payload.error ?? "삭제에 실패했습니다.");
      }

      clearLocalAppSettings();

      const supabase = createClient();
      await supabase.auth.signOut();

      router.replace("/login");
      router.refresh();
    } catch (error) {
      alert(error instanceof Error ? error.message : "삭제에 실패했습니다.");
    } finally {
      setDeleting(false);
    }
  }, [router]);

  return (
    <section className="mt-5 space-y-5" role="tabpanel" aria-label="계정 설정">
      <div>
        <h3 className="text-xs font-semibold uppercase tracking-widest text-zinc-400">
          계정
        </h3>
        <p className="mt-2 text-sm text-zinc-600">
          {username ? (
            <>
              아이디 <span className="font-medium text-zinc-900">{username}</span>
            </>
          ) : (
            "로그인된 계정"
          )}
        </p>
      </div>

      <div className="space-y-2">
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut || deleting}
          className="w-full rounded-lg border border-zinc-200 px-4 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50 disabled:opacity-50"
        >
          {loggingOut ? "로그아웃 중…" : "로그아웃"}
        </button>
      </div>

      <div className="rounded-lg border border-red-200 bg-red-50/60 p-4">
        <h3 className="text-sm font-semibold text-red-800">모든 정보 삭제</h3>
        <p className="mt-1 text-xs leading-relaxed text-red-700/90">
          일정, 할 일, 폴더, 메모와 계정을 서버에서 삭제합니다. 되돌릴 수 없습니다.
        </p>
        <button
          type="button"
          onClick={handleDeleteAll}
          disabled={loggingOut || deleting}
          className="mt-3 w-full rounded-lg bg-red-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-50"
        >
          {deleting ? "삭제 중…" : "모든 정보 삭제"}
        </button>
      </div>
    </section>
  );
}
