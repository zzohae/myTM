"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useState } from "react";
import { PIN_INPUT_CLASSNAME, sanitizePinInput, validatePin } from "@/lib/auth/pin";
import { mapAuthErrorMessage, usernameToAuthEmail, validateUsername } from "@/lib/auth/username";
import { createClient } from "@/lib/supabase/client";

const fieldClassName =
  "mt-1 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-sm text-zinc-900 outline-none focus:border-zinc-400";

interface LoginFormProps {
  signupAllowed?: boolean;
}

export function LoginForm({ signupAllowed = true }: LoginFormProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirect") ?? "/";
  const authError = searchParams.get("error") === "auth";

  const [username, setUsername] = useState("");
  const [pin, setPin] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(
    authError ? "로그인에 실패했습니다. 다시 시도해 주세요." : null,
  );

  const handleSubmit = useCallback(
    async (event: React.FormEvent) => {
      event.preventDefault();
      setSubmitting(true);
      setError(null);

      const usernameResult = validateUsername(username);
      if (!usernameResult.ok) {
        setError(usernameResult.error);
        setSubmitting(false);
        return;
      }

      const pinResult = validatePin(pin);
      if (!pinResult.ok) {
        setError(pinResult.error);
        setSubmitting(false);
        return;
      }

      try {
        const supabase = createClient();
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: usernameToAuthEmail(usernameResult.username),
          password: pinResult.pin,
        });

        if (signInError) {
          throw signInError;
        }

        router.replace(redirectTo);
        router.refresh();
      } catch (err) {
        const message =
          err instanceof Error ? err.message : "로그인에 실패했습니다.";
        setError(mapAuthErrorMessage(message));
      } finally {
        setSubmitting(false);
      }
    },
    [username, pin, redirectTo, router],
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
      </label>

      <label className="block">
        <span className="text-xs font-medium text-zinc-500">PIN</span>
        <input
          type="password"
          inputMode="numeric"
          autoComplete="current-password"
          required
          maxLength={6}
          pattern="\d{6}"
          value={pin}
          onChange={(e) => setPin(sanitizePinInput(e.target.value))}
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
        {submitting ? "로그인 중…" : "로그인"}
      </button>

      {signupAllowed && (
        <p className="text-center text-sm text-zinc-500">
          처음이신가요?{" "}
          <Link href="/signup" className="font-medium text-zinc-800 hover:underline">
            가입하기
          </Link>
        </p>
      )}
    </form>
  );
}
