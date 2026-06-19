import {
  getBodyTextColors,
  getContrastForeground,
  getHexLuminance,
  getImageAverageLuminance,
  getSurfaceColors,
} from "@/lib/theme/contrast";
import { DEFAULT_THEME } from "@/lib/theme/defaults";
import type { ScreenMode, ThemeSettings } from "@/types/theme.types";

function applyBodyTextColors(luminance: number) {
  const root = document.documentElement;
  const { text, muted, separator } = getBodyTextColors(luminance);

  root.style.setProperty("--theme-body-text", text);
  root.style.setProperty("--theme-body-text-muted", muted);
  root.style.setProperty("--theme-body-separator", separator);
  document.body.style.color = text;
}

function applySurfaceColors(mode: "light" | "dark") {
  const root = document.documentElement;
  const surface = getSurfaceColors(mode);

  root.style.setProperty("--theme-surface-bg", surface.bg);
  root.style.setProperty("--theme-surface-text", surface.text);
  root.style.setProperty("--theme-surface-text-muted", surface.textMuted);
  root.style.setProperty("--theme-surface-text-subtle", surface.textSubtle);
  root.style.setProperty("--theme-surface-border", surface.border);
  root.style.setProperty("--theme-surface-item-bg", surface.itemBg);
  root.style.setProperty("--theme-surface-item-border", surface.itemBorder);
  root.style.setProperty("--theme-surface-hover", surface.hover);
  root.style.setProperty("--theme-surface-handle", surface.handle);
  root.style.setProperty("--theme-surface-today-filled-bg", surface.todayFilledBg);
  root.style.setProperty("--theme-surface-today-filled-text", surface.todayFilledText);
  root.style.colorScheme = mode;
}

function clearBackgroundImageStyles(body: HTMLElement) {
  body.style.backgroundImage = "";
  body.style.backgroundSize = "";
  body.style.backgroundPosition = "";
  body.style.backgroundAttachment = "";
  body.style.backgroundRepeat = "";
}

export function resolveScreenMode(screenMode: ScreenMode): "light" | "dark" {
  if (screenMode === "light") return "light";
  if (screenMode === "dark") return "dark";

  if (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
  ) {
    return "dark";
  }

  return "light";
}

export async function applyThemeSettings(
  settings: ThemeSettings = DEFAULT_THEME,
) {
  if (typeof document === "undefined") return;

  const root = document.documentElement;
  const body = document.body;
  const mainForeground = getContrastForeground(settings.mainColor);
  const effectiveScreenMode = resolveScreenMode(settings.screenMode);

  root.style.setProperty("--theme-main", settings.mainColor);
  root.style.setProperty("--theme-main-foreground", mainForeground);
  applySurfaceColors(effectiveScreenMode);

  if (settings.backgroundMode === "image" && settings.backgroundImage) {
    body.style.backgroundColor = "transparent";
    body.style.backgroundImage = `url(${settings.backgroundImage})`;
    body.style.backgroundSize = "cover";
    body.style.backgroundPosition = "center";
    body.style.backgroundAttachment = "fixed";
    body.style.backgroundRepeat = "no-repeat";

    const luminance = await getImageAverageLuminance(settings.backgroundImage);
    applyBodyTextColors(luminance);
    return;
  }

  clearBackgroundImageStyles(body);
  body.style.backgroundColor = settings.backgroundColor;
  applyBodyTextColors(getHexLuminance(settings.backgroundColor));
}

export function normalizeThemeSettings(
  settings: Partial<ThemeSettings>,
): ThemeSettings {
  const hasImage =
    settings.backgroundMode === "image" &&
    typeof settings.backgroundImage === "string" &&
    settings.backgroundImage.length > 0;

  const base = {
    screenMode: settings.screenMode ?? DEFAULT_THEME.screenMode,
    mainColor: settings.mainColor ?? DEFAULT_THEME.mainColor,
  };

  if (hasImage) {
    return {
      ...base,
      backgroundMode: "image",
      backgroundColor: settings.backgroundColor ?? DEFAULT_THEME.backgroundColor,
      backgroundImage: settings.backgroundImage!,
    };
  }

  return {
    ...base,
    backgroundMode: "color",
    backgroundColor: settings.backgroundColor ?? DEFAULT_THEME.backgroundColor,
    backgroundImage: null,
  };
}
