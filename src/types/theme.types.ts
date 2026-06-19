export type ScreenMode = "system" | "light" | "dark";

export interface ThemeSettings {
  screenMode: ScreenMode;
  backgroundMode: "color" | "image";
  backgroundColor: string;
  backgroundImage: string | null;
  mainColor: string;
}

export const THEME_STORAGE_KEY = "mh-theme-settings";

export const SCREEN_MODE_OPTIONS: ReadonlyArray<{
  value: ScreenMode;
  label: string;
}> = [
  { value: "system", label: "기기 설정" },
  { value: "light", label: "밝은 화면" },
  { value: "dark", label: "어두운 화면" },
];

export const THEME_MAIN_COLOR_PRESETS = [
  "#3b82f6",
  "#22c55e",
  "#f97316",
  "#8b5cf6",
  "#f43f5e",
  "#14b8a6",
  "#eab308",
  "#18181b",
] as const;
