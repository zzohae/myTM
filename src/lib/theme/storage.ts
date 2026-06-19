import { normalizeThemeSettings } from "@/lib/theme/apply";
import { DEFAULT_THEME } from "@/lib/theme/defaults";
import { THEME_STORAGE_KEY, type ThemeSettings } from "@/types/theme.types";

export function loadThemeSettings(): ThemeSettings {
  if (typeof window === "undefined") return DEFAULT_THEME;

  try {
    const raw = localStorage.getItem(THEME_STORAGE_KEY);
    if (!raw) return DEFAULT_THEME;

    const parsed = JSON.parse(raw) as Partial<ThemeSettings> & {
      backgroundImage?: string | null;
    };

    // 이전 저장 형식: image만 있으면 image 모드로 마이그레이션
    if (!parsed.backgroundMode && parsed.backgroundImage) {
      parsed.backgroundMode = "image";
    }

    return normalizeThemeSettings(parsed);
  } catch {
    return DEFAULT_THEME;
  }
}

export function saveThemeSettings(settings: ThemeSettings) {
  const normalized = normalizeThemeSettings(settings);
  localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(normalized));
}
