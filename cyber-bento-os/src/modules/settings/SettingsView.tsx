"use client";

import { useAppStore } from "@/core/stores/appStore";
import { useThemeStore, THEME_PRESETS } from "@/core/stores/themeStore";
import { useWidgetStore } from "@/core/stores/widgetStore";
import { playSound } from "@/lib/sounds";
import { APP_NAME, APP_VERSION } from "@/lib/constants";
import { cn } from "@/lib/cn";
import styles from "./SettingsView.module.css";

export function SettingsView() {
  const {
    soundEnabled,
    setSoundEnabled,
    effectsEnabled,
    setEffectsEnabled,
    sidebarCollapsed,
    setSidebarCollapsed,
  } = useAppStore();

  const { activeThemeId, setActiveTheme } = useThemeStore();
  const resetLayout = useWidgetStore((s) => s.resetLayout);

  const handleToggle = (
    current: boolean,
    setter: (val: boolean) => void
  ) => {
    setter(!current);
    if (soundEnabled) playSound("click");
  };

  return (
    <div className={styles.view}>
      <div className={styles.header}>
        <h1 className={styles.title}>⚙ Settings</h1>
        <p className={styles.subtitle}>Configure your {APP_NAME} experience</p>
      </div>

      <div className={styles.sections}>
        {/* Appearance */}
        <section className={styles.section}>
          <h2 className={styles["section-title"]}>🎨 Appearance</h2>

          <div className={styles.setting}>
            <div className={styles["setting-info"]}>
              <span className={styles["setting-label"]}>Theme</span>
              <span className={styles["setting-desc"]}>Choose your color scheme</span>
            </div>
            <div className={styles["theme-grid"]}>
              {THEME_PRESETS.map((theme) => (
                <button
                  key={theme.id}
                  className={cn(
                    styles["theme-card"],
                    activeThemeId === theme.id && styles["theme-card--active"]
                  )}
                  onClick={() => {
                    setActiveTheme(theme.id);
                    if (soundEnabled) playSound("click");
                  }}
                >
                  <span
                    className={styles["theme-swatch"]}
                    style={{ backgroundColor: theme.colors.accent }}
                  />
                  <span className={styles["theme-name"]}>{theme.name}</span>
                  <span className={styles["theme-icon"]}>{theme.icon}</span>
                </button>
              ))}
            </div>
          </div>

          <div className={styles.setting}>
            <div className={styles["setting-info"]}>
              <span className={styles["setting-label"]}>Visual Effects</span>
              <span className={styles["setting-desc"]}>Animations, glows, and transitions</span>
            </div>
            <button
              className={cn(
                styles.toggle,
                effectsEnabled && styles["toggle--on"]
              )}
              onClick={() => handleToggle(effectsEnabled, setEffectsEnabled)}
              aria-label="Toggle visual effects"
            >
              <span className={styles["toggle-thumb"]} />
            </button>
          </div>
        </section>

        {/* Audio */}
        <section className={styles.section}>
          <h2 className={styles["section-title"]}>🔊 Audio</h2>

          <div className={styles.setting}>
            <div className={styles["setting-info"]}>
              <span className={styles["setting-label"]}>Sound Effects</span>
              <span className={styles["setting-desc"]}>UI click and feedback sounds</span>
            </div>
            <button
              className={cn(
                styles.toggle,
                soundEnabled && styles["toggle--on"]
              )}
              onClick={() => handleToggle(soundEnabled, setSoundEnabled)}
              aria-label="Toggle sound effects"
            >
              <span className={styles["toggle-thumb"]} />
            </button>
          </div>
        </section>

        {/* Layout */}
        <section className={styles.section}>
          <h2 className={styles["section-title"]}>📐 Layout</h2>

          <div className={styles.setting}>
            <div className={styles["setting-info"]}>
              <span className={styles["setting-label"]}>Sidebar Collapsed</span>
              <span className={styles["setting-desc"]}>Start with collapsed sidebar</span>
            </div>
            <button
              className={cn(
                styles.toggle,
                sidebarCollapsed && styles["toggle--on"]
              )}
              onClick={() => handleToggle(sidebarCollapsed, setSidebarCollapsed)}
              aria-label="Toggle sidebar collapse"
            >
              <span className={styles["toggle-thumb"]} />
            </button>
          </div>

          <div className={styles.setting}>
            <div className={styles["setting-info"]}>
              <span className={styles["setting-label"]}>Reset Dashboard</span>
              <span className={styles["setting-desc"]}>Restore default widget layout</span>
            </div>
            <button
              className={styles["danger-btn"]}
              onClick={() => {
                resetLayout();
                if (soundEnabled) playSound("success");
              }}
            >
              Reset Layout
            </button>
          </div>
        </section>

        {/* About */}
        <section className={styles.section}>
          <h2 className={styles["section-title"]}>ℹ️ About</h2>
          <div className={styles.about}>
            <div className={styles["about-row"]}>
              <span className={styles["about-label"]}>Application</span>
              <span className={styles["about-value"]}>{APP_NAME}</span>
            </div>
            <div className={styles["about-row"]}>
              <span className={styles["about-label"]}>Version</span>
              <span className={styles["about-value"]}>v{APP_VERSION}</span>
            </div>
            <div className={styles["about-row"]}>
              <span className={styles["about-label"]}>Framework</span>
              <span className={styles["about-value"]}>Next.js 15 + React 19</span>
            </div>
            <div className={styles["about-row"]}>
              <span className={styles["about-label"]}>State</span>
              <span className={styles["about-value"]}>Zustand + localStorage</span>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
