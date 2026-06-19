"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { SettingsModal } from "@/components/theme/SettingsModal";
import { DEFAULT_THEME } from "@/lib/theme/defaults";
import { applyThemeSettings } from "@/lib/theme/apply";
import { loadThemeSettings, saveThemeSettings } from "@/lib/theme/storage";
import type { ThemeSettings } from "@/types/theme.types";

interface ThemeContextValue {
  theme: ThemeSettings;
  setTheme: (settings: ThemeSettings) => void;
  openSettings: () => void;
  closeSettings: () => void;
  settingsOpen: boolean;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error("useTheme must be used within ThemeProvider");
  }
  return ctx;
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setThemeState] = useState<ThemeSettings>(DEFAULT_THEME);
  const [hydrated, setHydrated] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    const saved = loadThemeSettings();
    setThemeState(saved);
    void applyThemeSettings(saved).then(() => setHydrated(true));
  }, []);

  useEffect(() => {
    if (theme.screenMode !== "system") return;

    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const handleChange = () => {
      void applyThemeSettings(theme);
    };

    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
  }, [theme]);

  const setTheme = useCallback((settings: ThemeSettings) => {
    setThemeState(settings);
    saveThemeSettings(settings);
    void applyThemeSettings(settings);
  }, []);

  const value = useMemo(
    () => ({
      theme,
      setTheme,
      openSettings: () => setSettingsOpen(true),
      closeSettings: () => setSettingsOpen(false),
      settingsOpen,
    }),
    [theme, setTheme, settingsOpen],
  );

  return (
    <ThemeContext.Provider value={value}>
      {children}
      {hydrated && (
        <SettingsModal
          open={settingsOpen}
          theme={theme}
          onClose={() => setSettingsOpen(false)}
          onSave={setTheme}
        />
      )}
    </ThemeContext.Provider>
  );
}
