import { Suspense } from "react";
import { LoginForm } from "@/components/auth/LoginForm";
import { isSignupAllowed } from "@/lib/auth/config";

export default function LoginPage() {
  const signupAllowed = isSignupAllowed();

  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-8">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl [color-scheme:light]">
        <h1 className="text-lg font-semibold text-zinc-900">로그인</h1>
        <p className="mt-1 text-sm text-zinc-500">뭐해야됨에 로그인합니다.</p>
        <div className="mt-6">
          <Suspense fallback={<p className="text-sm text-zinc-500">불러오는 중…</p>}>
            <LoginForm signupAllowed={signupAllowed} />
          </Suspense>
        </div>
      </div>
    </main>
  );
}
