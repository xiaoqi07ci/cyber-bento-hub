"use client";

import { useEffect } from "react";
import { usePomodoroStore, type PomodoroMode } from "@/modules/pomodoro/pomodoroStore";
import { playSound } from "@/lib/sounds";
import styles from "./PomodoroView.module.css";
import { cn } from "@/lib/cn";

const RADIUS = 90;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function formatTime(sec: number) {
  const m = Math.floor(sec / 60).toString().padStart(2, "0");
  const s = (sec % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

function formatFocusTime(sec: number) {
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

const MODE_LABELS: Record<PomodoroMode, string> = {
  work: "FOCUS SESSION",
  "short-break": "SHORT BREAK",
  "long-break": "LONG BREAK",
};

export function PomodoroView() {
  const store = usePomodoroStore();
  const {
    mode, timeLeft, isRunning, sessionsCompleted, totalFocusTime,
    workDuration, shortBreakDuration, longBreakDuration,
    start, pause, reset, setMode, tick, completeSession, longBreakInterval,
  } = store;

  useEffect(() => {
    if (!isRunning) return;
    const interval = setInterval(() => {
      usePomodoroStore.getState().tick();
    }, 1000);
    return () => clearInterval(interval);
  }, [isRunning]);

  useEffect(() => {
    if (timeLeft === 0 && !isRunning) {
      playSound("success");
    }
  }, [timeLeft, isRunning]);

  const total =
    mode === "work"
      ? workDuration
      : mode === "short-break"
      ? shortBreakDuration
      : longBreakDuration;
  const progress = total > 0 ? timeLeft / total : 0;
  const dashOffset = CIRCUMFERENCE * (1 - progress);

  return (
    <div className={styles.view}>
      {/* Left: Timer */}
      <div className={styles.timer}>
        {/* Mode buttons */}
        <div className={styles["mode-tabs"]}>
          {(["work", "short-break", "long-break"] as PomodoroMode[]).map((m) => (
            <button
              key={m}
              className={cn(styles["mode-tab"], mode === m && styles["mode-tab--active"])}
              onClick={() => setMode(m)}
            >
              {m === "work" ? "⚡ Focus" : m === "short-break" ? "☕ Short Break" : "🌙 Long Break"}
            </button>
          ))}
        </div>

        {/* Ring */}
        <div className={styles["ring-wrap"]}>
          <svg width="240" height="240" viewBox="0 0 240 240" className={styles["ring-svg"]}>
            <circle className={styles["ring-bg"]} cx="120" cy="120" r={RADIUS} />
            <circle
              className={styles["ring-fg"]}
              cx="120" cy="120" r={RADIUS}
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
          <button className={styles["ctrl-btn"]} onClick={reset} title="Reset">↺</button>
          <button className={styles["play-btn"]} onClick={isRunning ? pause : start}>
            {isRunning ? "⏸" : "▶"}
          </button>
          <button
            className={styles["ctrl-btn"]}
            onClick={() => { completeSession(); playSound("chime"); }}
            title="Skip"
          >
            ⏭
          </button>
        </div>

        {/* Sessions dots */}
        <div className={styles.sessions}>
          {Array.from({ length: longBreakInterval }, (_, i) => (
            <div
              key={i}
              className={cn(styles["session-dot"], i < (sessionsCompleted % longBreakInterval) && styles["session-dot--done"])}
            />
          ))}
        </div>
      </div>

      {/* Right: Stats */}
      <div className={styles.stats}>
        <h2 className={styles["stats-title"]}>Session Stats</h2>

        <div className={styles["stat-grid"]}>
          <div className={styles["stat-card"]}>
            <span className={styles["stat-value"]}>{sessionsCompleted}</span>
            <span className={styles["stat-label"]}>Sessions<br/>Completed</span>
          </div>
          <div className={styles["stat-card"]}>
            <span className={styles["stat-value"]}>{formatFocusTime(totalFocusTime)}</span>
            <span className={styles["stat-label"]}>Total<br/>Focus Time</span>
          </div>
          <div className={styles["stat-card"]}>
            <span className={styles["stat-value"]}>{Math.floor(workDuration / 60)}</span>
            <span className={styles["stat-label"]}>Work<br/>Minutes</span>
          </div>
          <div className={styles["stat-card"]}>
            <span className={styles["stat-value"]}>{Math.floor(shortBreakDuration / 60)}</span>
            <span className={styles["stat-label"]}>Break<br/>Minutes</span>
          </div>
        </div>

        <div className={styles.tips}>
          <div className={styles["tip-title"]}>💡 Pomodoro Tips</div>
          <ul className={styles["tip-list"]}>
            <li>Work for 25 min, break for 5 min</li>
            <li>After 4 sessions, take a 15 min break</li>
            <li>Remove distractions during focus sessions</li>
            <li>Review your progress at day end</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
