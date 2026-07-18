/* ============================================
   Cyber Bento OS — App Store (Zustand)
   ============================================
   Global application state: boot status, sidebar,
   active view, system preferences.
   ============================================ */

import { create } from "zustand";
import { persist } from "zustand/middleware";

interface AppState {
  // Boot
  hasBooted: boolean;
  setBooted: (booted: boolean) => void;

  // Sidebar
  sidebarOpen: boolean;
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;

  // Active View
  activeView: string;
  setActiveView: (view: string) => void;

  // Sound
  soundEnabled: boolean;
  setSoundEnabled: (enabled: boolean) => void;

  // Effects
  effectsEnabled: boolean;
  setEffectsEnabled: (enabled: boolean) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      hasBooted: false,
      setBooted: (booted) => set({ hasBooted: booted }),

      sidebarOpen: true,
      sidebarCollapsed: false,
      toggleSidebar: () => set((s) => ({ sidebarOpen: !s.sidebarOpen })),
      setSidebarCollapsed: (collapsed) =>
        set({ sidebarCollapsed: collapsed }),

      activeView: "dashboard",
      setActiveView: (view) => set({ activeView: view }),

      soundEnabled: true,
      setSoundEnabled: (enabled) => set({ soundEnabled: enabled }),

      effectsEnabled: true,
      setEffectsEnabled: (enabled) => set({ effectsEnabled: enabled }),
    }),
    {
      name: "cyber-bento-app",
      partialize: (state) => ({
        sidebarCollapsed: state.sidebarCollapsed,
        soundEnabled: state.soundEnabled,
        effectsEnabled: state.effectsEnabled,
        activeView: state.activeView,
      }),
    }
  )
);
