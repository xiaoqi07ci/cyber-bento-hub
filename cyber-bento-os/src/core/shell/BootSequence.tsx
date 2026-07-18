"use client";

import { useState, useEffect, useCallback } from "react";
import { useAppStore } from "@/core/stores/appStore";
import { BOOT_MESSAGES, APP_NAME } from "@/lib/constants";
import { playSound } from "@/lib/sounds";
import styles from "./BootSequence.module.css";

export function BootSequence() {
  const setBooted = useAppStore((s) => s.setBooted);
  const soundEnabled = useAppStore((s) => s.soundEnabled);
  const [visibleLines, setVisibleLines] = useState<number>(0);
  const [isExiting, setIsExiting] = useState(false);

  const progress = Math.round((visibleLines / BOOT_MESSAGES.length) * 100);

  const completeBoot = useCallback(() => {
    setIsExiting(true);
    setTimeout(() => {
      setBooted(true);
    }, 600);
  }, [setBooted]);

  useEffect(() => {
    // Play boot sound on first user interaction
    const playBootSound = () => {
      if (soundEnabled) playSound("boot");
      document.removeEventListener("click", playBootSound);
    };
    document.addEventListener("click", playBootSound);

    // Sequentially reveal boot lines
    const timers: ReturnType<typeof setTimeout>[] = [];

    BOOT_MESSAGES.forEach((_, i) => {
      timers.push(
        setTimeout(() => {
          setVisibleLines(i + 1);
          if (soundEnabled) playSound("click");
        }, 400 + i * 350)
      );
    });

    // Complete boot after all lines
    timers.push(
      setTimeout(() => {
        completeBoot();
      }, 400 + BOOT_MESSAGES.length * 350 + 600)
    );

    return () => {
      timers.forEach(clearTimeout);
      document.removeEventListener("click", playBootSound);
    };
  }, [completeBoot, soundEnabled]);

  // Allow skip on click
  const handleSkip = () => {
    if (!isExiting) {
      completeBoot();
    }
  };

  return (
    <div
      className={`${styles.boot} ${isExiting ? styles["boot--exiting"] : ""}`}
      onClick={handleSkip}
      role="status"
      aria-label="System booting"
    >
      <div className={styles.boot__logo}>{APP_NAME}</div>

      <div className={styles.boot__terminal}>
        <div className={styles.boot__terminal_header || styles["boot__terminal-header"]}>
          <span className={`${styles.boot__dot} ${styles["boot__dot--red"]}`} />
          <span className={`${styles.boot__dot} ${styles["boot__dot--yellow"]}`} />
          <span className={`${styles.boot__dot} ${styles["boot__dot--green"]}`} />
          <span className={styles["boot__terminal-title"]}>system://boot</span>
        </div>

        <div className={styles.boot__lines}>
          {BOOT_MESSAGES.slice(0, visibleLines).map((msg, i) => (
            <div
              key={i}
              className={`${styles.boot__line} ${
                i === BOOT_MESSAGES.length - 1 ? styles["boot__line--success"] : ""
              }`}
              style={{ animationDelay: `${i * 50}ms` }}
            >
              <span className={styles["boot__line--prefix"]}>▸</span>
              {msg}
            </div>
          ))}
        </div>
      </div>

      <div className={styles.boot__progress}>
        <div className={styles["boot__progress-bar"]}>
          <div
            className={styles["boot__progress-fill"]}
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className={styles["boot__progress-text"]}>
          {progress < 100 ? `BOOTING... ${progress}%` : "SYSTEM ONLINE"}
        </span>
      </div>
    </div>
  );
}
