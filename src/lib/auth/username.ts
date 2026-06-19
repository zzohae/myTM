const DEFAULT_AUTH_EMAIL_DOMAIN = "mh.local";

export function getAuthEmailDomain(): string {
  return process.env.NEXT_PUBLIC_AUTH_EMAIL_DOMAIN ?? DEFAULT_AUTH_EMAIL_DOMAIN;
}

export function normalizeUsername(input: string): string {
  return input.trim().toLowerCase();
}

export type UsernameValidationResult =
  | { ok: true; username: string }
  | { ok: false; error: string };

export function validateUsername(input: string): UsernameValidationResult {
  const username = normalizeUsername(input);

  if (!username) {
    return { ok: false, error: "아이디를 입력해 주세요." };
  }

  if (!/^[a-z0-9_]{3,20}$/.test(username)) {
    return {
      ok: false,
      error: "아이디는 3~20자의 영문 소문자, 숫자, _ 만 사용할 수 있습니다.",
    };
  }

  return { ok: true, username };
}

export function usernameToAuthEmail(username: string): string {
  const result = validateUsername(username);
  if (!result.ok) {
    throw new Error(result.error);
  }

  return `${result.username}@${getAuthEmailDomain()}`;
}

export function mapAuthErrorMessage(message: string): string {
  const lower = message.toLowerCase();

  if (lower.includes("invalid login credentials")) {
    return "아이디 또는 PIN이 올바르지 않습니다.";
  }
  if (lower.includes("password should be at least") || lower.includes("weak password")) {
    return "Supabase 최소 비밀번호 길이를 6자로 설정해 주세요.";
  }
  if (lower.includes("user already registered") || lower.includes("already been registered")) {
    return "이미 사용 중인 아이디입니다.";
  }

  return message;
}
