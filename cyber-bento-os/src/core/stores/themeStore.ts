/* ============================================
   Cyber Bento OS — Theme Store (Zustand)
   ============================================
   Manages theme presets, custom themes, and
   CSS variable injection.
   ============================================ */

import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface ThemeColors {
  accent: string;
  accentRgb: string;
  bgPrimary: string;
  bgSecondary: string;
  bgSurface: string;
  textPrimary: string;
  textSecondary: string;
  danger: string;
  warning: string;
  success: string;
}

export interface ThemePreset {
  id: string;
  name: string;
  icon: string;
  colors: ThemeColors;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: "cyber",
    name: "Cyber Teal",
    icon: "🌊",
    colors: {
      accent: "#00ffcc",
      accentRgb: "0, 255, 204",
      bgPrimary: "#060608",
      bgSecondary: "#0a0c14",
      bgSurface: "rgba(10, 14, 25, 0.65)",
      textPrimary: "#e8ecf4",
      textSecondary: "#94a3b8",
      danger: "#ff0055",
      warning: "#ffaa00",
      success: "#00ff66",
    },
  },
  {
    id: "matrix",
    name: "Matrix Green",
    icon: "🟢",
    colors: {
      accent: "#00ff33",
      accentRgb: "0, 255, 51",
      bgPrimary: "#020804",
      bgSecondary: "#071209",
      bgSurface: "rgba(5, 18, 8, 0.65)",
      textPrimary: "#d4f5d4",
      textSecondary: "#7aad7a",
      danger: "#ff3333",
      warning: "#ffcc00",
      success: "#00ff33",
    },
  },
  {
    id: "midnight",
    name: "Midnight Blue",
    icon: "🔵",
    colors: {
      accent: "#4d8bff",
      accentRgb: "77, 139, 255",
      bgPrimary: "#060810",
      bgSecondary: "#0a0e1c",
      bgSurface: "rgba(8, 12, 28, 0.65)",
      textPrimary: "#dce4f5",
      textSecondary: "#7889a8",
      danger: "#ff4466",
      warning: "#ffbb33",
      success: "#33dd77",
    },
  },
  {
    id: "neon",
    name: "Neon Pink",
    icon: "💜",
    colors: {
      accent: "#ff00aa",
      accentRgb: "255, 0, 170",
      bgPrimary: "#0a0408",
      bgSecondary: "#140a12",
      bgSurface: "rgba(20, 8, 16, 0.65)",
      textPrimary: "#f5dcea",
      textSecondary: "#a87894",
      danger: "#ff3344",
      warning: "#ffaa22",
      success: "#22ff88",
    },
  },
  {
    id: "ember",
    name: "Ember Orange",
    icon: "🔥",
    colors: {
      accent: "#ff6600",
      accentRgb: "255, 102, 0",
      bgPrimary: "#080604",
      bgSecondary: "#14100a",
      bgSurface: "rgba(20, 14, 8, 0.65)",
      textPrimary: "#f5ece0",
      textSecondary: "#a8947a",
      danger: "#ff2222",
      warning: "#ffcc00",
      success: "#44dd44",
    },
  },
];

interface ThemeState {
  activeThemeId: string;
  setActiveTheme: (id: string) => void;
  getActiveTheme: () => ThemePreset;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set, get) => ({
      activeThemeId: "cyber",

      setActiveTheme: (id: string) => {
        set({ activeThemeId: id });
        applyThemeToDOM(
          THEME_PRESETS.find((t) => t.id === id) || THEME_PRESETS[0]
        );
      },

      getActiveTheme: () => {
        const { activeThemeId } = get();
        return (
          THEME_PRESETS.find((t) => t.id === activeThemeId) || THEME_PRESETS[0]
        );
      },
    }),
    {
      name: "cyber-bento-theme",
    }
  )
);

/**
 * Injects theme colors as CSS custom properties on <html>.
 */
export function applyThemeToDOM(theme: ThemePreset): void {
  const root = document.documentElement;
  const c = theme.colors;

  root.style.setProperty("--color-accent", c.accent);
  root.style.setProperty("--color-accent-rgb", c.accentRgb);
  root.style.setProperty("--color-accent-hover", lighten(c.accent, 20));
  root.style.setProperty("--color-accent-dim", `rgba(${c.accentRgb}, 0.08)`);
  root.style.setProperty("--color-accent-glow", `rgba(${c.accentRgb}, 0.25)`);
  root.style.setProperty("--color-bg-primary", c.bgPrimary);
  root.style.setProperty("--color-bg-secondary", c.bgSecondary);
  root.style.setProperty("--color-bg-surface", c.bgSurface);
  root.style.setProperty("--color-text-primary", c.textPrimary);
  root.style.setProperty("--color-text-secondary", c.textSecondary);
  root.style.setProperty("--color-danger", c.danger);
  root.style.setProperty("--color-warning", c.warning);
  root.style.setProperty("--color-success", c.success);
  root.style.setProperty("--color-border-accent", `rgba(${c.accentRgb}, 0.2)`);
  root.style.setProperty("--color-border-hover", `rgba(${c.accentRgb}, 0.4)`);
  root.style.setProperty(
    "--shadow-glow",
    `0 0 20px rgba(${c.accentRgb}, 0.15), 0 0 40px rgba(${c.accentRgb}, 0.05)`
  );
}

/** Simple hex lighten utility */
function lighten(hex: string, percent: number): string {
  const num = parseInt(hex.replace("#", ""), 16);
  const r = Math.min(255, (num >> 16) + Math.round(2.55 * percent));
  const g = Math.min(255, ((num >> 8) & 0x00ff) + Math.round(2.55 * percent));
  const b = Math.min(255, (num & 0x0000ff) + Math.round(2.55 * percent));
  return `#${((r << 16) | (g << 8) | b).toString(16).padStart(6, "0")}`;
}
