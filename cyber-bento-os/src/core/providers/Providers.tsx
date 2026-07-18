"use client";

import { useEffect } from "react";
import { useThemeStore, applyThemeToDOM, THEME_PRESETS } from "@/core/stores/themeStore";

/**
 * Wraps the app with all necessary providers.
 * Currently handles theme initialization.
 * Will expand to include Auth, Sync, etc. in Phase 2.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  const activeThemeId = useThemeStore((s) => s.activeThemeId);

  // Apply theme on mount and when it changes
  useEffect(() => {
    const theme =
      THEME_PRESETS.find((t) => t.id === activeThemeId) || THEME_PRESETS[0];
    applyThemeToDOM(theme);
  }, [activeThemeId]);

  return <>{children}</>;
}
