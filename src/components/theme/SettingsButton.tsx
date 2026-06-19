"use client";

import { SettingsIcon } from "@/components/icons/SettingsIcon";
import { useTheme } from "@/components/theme/ThemeProvider";

export function SettingsButton() {
  const { openSettings } = useTheme();

  return (
    <button
      type="button"
      onClick={openSettings}
      className="theme-body-text-muted flex size-9 items-center justify-center rounded-lg border border-zinc-200/80 hover:bg-white/10"
      aria-label="설정"
      title="설정"
    >
      <SettingsIcon className="size-5" />
    </button>
  );
}
