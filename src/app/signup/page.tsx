import { redirect } from "next/navigation";
import { SignupForm } from "@/components/auth/SignupForm";
import { isSignupAllowed } from "@/lib/auth/config";

export default function SignupPage() {
  if (!isSignupAllowed()) {
    redirect("/login");
  }

  return (
    <main className="flex min-h-dvh items-center justify-center px-4 py-8">
      <div className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl [color-scheme:light]">
        <h1 className="text-lg font-semibold text-zinc-900">가입하기</h1>
        <p className="mt-1 text-sm text-zinc-500">
          이 인스턴스의 첫 계정을 만들거나 추가 계정을 등록합니다.
        </p>
        <div className="mt-6">
          <SignupForm />
        </div>
      </div>
    </main>
  );
}
