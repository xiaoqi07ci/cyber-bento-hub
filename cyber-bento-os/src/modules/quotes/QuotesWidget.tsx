"use client";

import { useState, useEffect, useCallback } from "react";
import { DEV_QUOTES } from "@/lib/constants";
import styles from "./QuotesWidget.module.css";

const ROTATE_INTERVAL = 15000; // 15 seconds

export function QuotesWidget() {
  const [index, setIndex] = useState(() =>
    Math.floor(Math.random() * DEV_QUOTES.length)
  );
  const [visible, setVisible] = useState(true);

  const goTo = useCallback((nextIndex: number) => {
    setVisible(false);
    setTimeout(() => {
      setIndex(nextIndex);
      setVisible(true);
    }, 300);
  }, []);

  const next = useCallback(() => {
    goTo((index + 1) % DEV_QUOTES.length);
  }, [index, goTo]);

  const prev = useCallback(() => {
    goTo((index - 1 + DEV_QUOTES.length) % DEV_QUOTES.length);
  }, [index, goTo]);

  // Auto-rotate
  useEffect(() => {
    const timer = setInterval(next, ROTATE_INTERVAL);
    return () => clearInterval(timer);
  }, [next]);

  const visibleDots = Math.min(DEV_QUOTES.length, 8);
  const dotIndex = index % visibleDots;

  return (
    <div className={styles.quotes}>
      <div className={styles["quote-block"]}>
        <span className={styles["quote-mark"]} aria-hidden="true">"</span>
        <p
          className={`${styles["quote-text"]} ${
            visible ? styles["quote-text--visible"] : styles["quote-text--entering"]
          }`}
        >
          {DEV_QUOTES[index]}
        </p>
      </div>

      <div className={styles.controls}>
        <div className={styles.nav}>
          <button
            className={styles["nav-btn"]}
            onClick={prev}
            aria-label="Previous quote"
          >
            ‹
          </button>
          <button
            className={styles["nav-btn"]}
            onClick={next}
            aria-label="Next quote"
          >
            ›
          </button>
        </div>

        <div className={styles.dots} aria-hidden="true">
          {Array.from({ length: visibleDots }).map((_, i) => (
            <div
              key={i}
              className={`${styles.dot} ${dotIndex === i ? styles["dot--active"] : ""}`}
            />
          ))}
        </div>

        <span className={styles["quote-index"]}>
          {index + 1}/{DEV_QUOTES.length}
        </span>
      </div>
    </div>
  );
}
