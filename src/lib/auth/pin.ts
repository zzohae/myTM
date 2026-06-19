export type PinValidationResult =
  | { ok: true; pin: string }
  | { ok: false; error: string };

export function sanitizePinInput(value: string): string {
  return value.replace(/\D/g, "").slice(0, 6);
}

export function validatePin(input: string): PinValidationResult {
  const pin = sanitizePinInput(input);

  if (!/^\d{6}$/.test(pin)) {
    return { ok: false, error: "PIN은 숫자 6자리입니다." };
  }

  return { ok: true, pin };
}

export const PIN_INPUT_CLASSNAME =
  "mt-1 w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-center text-lg tracking-[0.4em] text-zinc-900 outline-none focus:border-zinc-400";
