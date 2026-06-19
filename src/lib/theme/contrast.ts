import { DARK_SURFACE_BACKGROUND } from "@/lib/theme/defaults";

export function getHexLuminance(hex: string): number {
  const normalized = hex.replace("#", "");
  if (normalized.length !== 6) return 1;

  const r = Number.parseInt(normalized.slice(0, 2), 16);
  const g = Number.parseInt(normalized.slice(2, 4), 16);
  const b = Number.parseInt(normalized.slice(4, 6), 16);

  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

export function getContrastForeground(hex: string): string {
  return getHexLuminance(hex) > 0.55 ? "#18181b" : "#ffffff";
}

export function getBodyTextColors(luminance: number) {
  if (luminance > 0.55) {
    return { text: "#18181b", muted: "#71717a", separator: "#d4d4d8" };
  }
  return { text: "#fafafa", muted: "#d4d4d8", separator: "#52525b" };
}

export function getSurfaceColors(mode: "light" | "dark") {
  if (mode === "light") {
    return {
      bg: "#ffffff",
      text: "#18181b",
      textMuted: "#71717a",
      textSubtle: "#a1a1aa",
      border: "#e4e4e7",
      itemBg: "#fafafa",
      itemBorder: "#f4f4f5",
      hover: "#fafafa",
      handle: "#d4d4d8",
      todayFilledBg: "#18181b",
      todayFilledText: "#ffffff",
    };
  }

  return {
    bg: DARK_SURFACE_BACKGROUND,
    text: "#fafafa",
    textMuted: "#d4d4d8",
    textSubtle: "#a1a1aa",
    border: "#52525b",
    itemBg: "#404040",
    itemBorder: "#52525b",
    hover: "#404040",
    handle: "#52525b",
    todayFilledBg: "#fafafa",
    todayFilledText: "#18181b",
  };
}

export function getImageAverageLuminance(dataUrl: string): Promise<number> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      try {
        const canvas = document.createElement("canvas");
        const size = 48;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          resolve(0.35);
          return;
        }
        ctx.drawImage(img, 0, 0, size, size);
        const { data } = ctx.getImageData(0, 0, size, size);
        let sum = 0;
        const pixels = data.length / 4;
        for (let i = 0; i < data.length; i += 4) {
          sum +=
            (0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]) / 255;
        }
        resolve(sum / pixels);
      } catch {
        resolve(0.35);
      }
    };
    img.onerror = () => resolve(0.35);
    img.src = dataUrl;
  });
}
