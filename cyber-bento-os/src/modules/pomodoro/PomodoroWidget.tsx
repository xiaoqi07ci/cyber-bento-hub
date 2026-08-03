"use client";

import { useEffect, useRef } from "react";
import { usePomodoroStore, type PomodoroMode } from "./pomodoroStore";
import { playSound } from "@/lib/sounds";
import styles from "./PomodoroWidget.module.css";
import { cn } from "@/lib/cn";

const RADIUS = 54;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function getTotal(mode: PomodoroMode, state: ReturnType<typeof usePomodoroStore.getState>) {
  if (mode === "work") return state.workDuration;
  if (mode === "short-break") return state.shortBreakDuration;
  return state.longBreakDuration;
}

function formatTime(seconds: number) {
  const m = Math.floor(seconds / 60).toString().padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

const MODE_LABELS: Record<PomodoroMode, string> = {
  work: "FOCUS",
  "short-break": "SHORT BREAK",
  "long-break": "LONG BREAK",
};

export function PomodoroWidget() {
  const store = usePomodoroStore();
  const { mode, timeLeft, isRunning, sessionsCompleted, start, pause, reset, setMode } =
    store;

  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const prevIsRunning = useRef(isRunning);
  const prevTimeLeft = useRef(timeLeft);

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        usePomodoroStore.getState().tick();
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isRunning]);

  // Play sound on session complete (detect reset from previous timeLeft)
  useEffect(() => {
    if (prevTimeLeft.current > 5 && timeLeft <= 1 && isRunning) {
      playSound("success");
    }
    prevTimeLeft.current = timeLeft;
  }, [timeLeft, isRunning]);

  const total = getTotal(mode, usePomodoroStore.getState());
  const progress = total > 0 ? timeLeft / total : 0;
  const dashOffset = CIRCUMFERENCE * (1 - progress);

  const longBreakInterval = store.longBreakInterval;
  const sessionDots = Array.from({ length: longBreakInterval }, (_, i) => i);

  return (
    <div className={styles.pomodoro}>
      {/* Mode Tabs */}
      <div className={styles["mode-tabs"]}>
        {(["work", "short-break", "long-break"] as PomodoroMode[]).map((m) => (
          <button
            key={m}
            className={cn(styles["mode-tab"], mode === m && styles["mode-tab--active"])}
            onClick={() => setMode(m)}
          >
            {m === "work" ? "Focus" : m === "short-break" ? "Break" : "Long"}
          </button>
        ))}
      </div>

      {/* Ring Timer */}
      <div className={styles["ring-wrap"]}>
        <svg
          className={styles["ring-svg"]}
          width="130"
          height="130"
          viewBox="0 0 130 130"
        >
          <circle className={styles["ring-bg"]} cx="65" cy="65" r={RADIUS} />
          <circle
            className={styles["ring-progress"]}
            cx="65"
            cy="65"
            r={RADIUS}
            strokeDasharray={CIRCUMFERENCE}
            strokeDashoffset={dashOffset}
          />
        </svg>
        <div className={styles["ring-center"]}>
          <span className={styles["time-display"]}>{formatTime(timeLeft)}</span>
          <span className={styles["mode-label"]}>{MODE_LABELS[mode]}</span>
        </div>
      </div>

      {/* Controls */}
      <div className={styles.controls}>
        <button
          className={styles["ctrl-btn"]}
          onClick={reset}
          aria-label="Reset timer"
          title="Reset"
        >
          ↺
        </button>
        <button
          className={styles["play-btn"]}
          onClick={isRunning ? pause : start}
          aria-label={isRunning ? "Pause" : "Start"}
        >
          {isRunning ? "⏸" : "▶"}
        </button>
        <button
          className={styles["ctrl-btn"]}
          onClick={() => {
            usePomodoroStore.getState().completeSession();
            playSound("chime");
          }}
          aria-label="Skip session"
          title="Skip"
        >
          ⏭
        </button>
      </div>

      {/* Session Dots */}
      <div className={styles.sessions}>
        {sessionDots.map((i) => (
          <div
            key={i}
            className={cn(
              styles["session-dot"],
              i < (sessionsCompleted % longBreakInterval) && styles["session-dot--done"]
            )}
            title={`Session ${i + 1}`}
          />
        ))}
      </div>
    </div>
  );
}
