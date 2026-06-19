"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { PIN_INPUT_CLASSNAME, sanitizePinInput, validatePin } from "@/lib/auth/pin";
import {
  mapAuthErrorMessage,
  usernameToAuthEmail,
  validateUsername,
} from "@/lib/auth/username";
import { createClient } from "@/lib/supabase/client";

const fieldClassName =
  "mt-1 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-400";

export function SignupForm() {
  const router = useRouter();
  const [username, setUsername] = useState("");
  const [pin, setPin] = useState("");
  const [pinConfirm, setPinConfirm] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = useCallback(
    async (event: React.FormEvent) => {
      event.preventDefault();
      setError(null);

      const usernameResult = validateUsername(username);
      if (!usernameResult.ok) {
        setError(usernameResult.error);
        return;
      }

      const pinResult = validatePin(pin);
      if (!pinResult.ok) {
        setError(pinResult.error);
        return;
      }
      if (pin !== pinConfirm) {
        setError("PIN이 일치하지 않습니다.");
        return;
      }

      setSubmitting(true);
      try {
        const response = await fetch("/api/auth/signup", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: usernameResult.username,
            pin: pinResult.pin,
          }),
        });

        const payload = (await response.json()) as {
          error?: string;
          needsEmailConfirmation?: boolean;
        };

        if (!response.ok) {
          throw new Error(payload.error ?? "가입에 실패했습니다.");
        }

        if (payload.needsEmailConfirmation) {
          throw new Error(
            "가입 확인이 필요합니다. SUPABASE_SERVICE_ROLE_KEY를 설정하거나 이메일 확인을 비활성화해 주세요.",
          );
        }

        const supabase = createClient();
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: usernameToAuthEmail(usernameResult.username),
          password: pinResult.pin,
        });

        if (signInError) {
          router.replace("/login");
          return;
        }

        router.replace("/");
        router.refresh();
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "가입에 실패했습니다.";
        setError(mapAuthErrorMessage(message));
      } finally {
        setSubmitting(false);
      }
    },
    [username, pin, pinConfirm, router],
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <label className="block">
        <span className="text-xs font-medium text-zinc-500">아이디</span>
        <input
          type="text"
          autoComplete="username"
          required
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          className={fieldClassName}
          spellCheck={false}
        />
        <p className="mt-1 text-xs text-zinc-400">3~20자 · 영문 소문자, 숫자, _</p>
      </label>

      <label className="block">
        <span className="text-xs font-medium text-zinc-500">PIN</span>
        <input
          type="password"
          inputMode="numeric"
          autoComplete="new-password"
          required
          maxLength={6}
          pattern="\d{6}"
          value={pin}
          onChange={(e) => setPin(sanitizePinInput(e.target.value))}
          className={PIN_INPUT_CLASSNAME}
          placeholder="••••••"
        />
      </label>

      <label className="block">
        <span className="text-xs font-medium text-zinc-500">PIN 확인</span>
        <input
          type="password"
          inputMode="numeric"
          autoComplete="new-password"
          required
          maxLength={6}
          pattern="\d{6}"
          value={pinConfirm}
          onChange={(e) => setPinConfirm(sanitizePinInput(e.target.value))}
          className={PIN_INPUT_CLASSNAME}
          placeholder="••••••"
        />
      </label>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 disabled:opacity-50"
      >
        {submitting ? "가입 중…" : "가입하기"}
      </button>

      <p className="text-center text-sm text-zinc-500">
        이미 계정이 있나요?{" "}
        <Link href="/login" className="font-medium text-zinc-800 hover:underline">
          로그인
        </Link>
      </p>
    </form>
  );
}
