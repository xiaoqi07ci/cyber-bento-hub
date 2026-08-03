/* ============================================
   Cyber Bento OS — Pomodoro Store
   ============================================
   25/5 Pomodoro timer with session tracking,
   long break after 4 sessions, and sound hooks.
   ============================================ */

import { create } from "zustand";
import { persist } from "zustand/middleware";

export type PomodoroMode = "work" | "short-break" | "long-break";

const DURATIONS: Record<PomodoroMode, number> = {
  work: 25 * 60,
  "short-break": 5 * 60,
  "long-break": 15 * 60,
};

interface PomodoroState {
  mode: PomodoroMode;
  timeLeft: number; // seconds
  isRunning: boolean;
  sessionsCompleted: number;
  totalFocusTime: number; // total seconds focused (lifetime)

  // Settings
  workDuration: number; // seconds
  shortBreakDuration: number;
  longBreakDuration: number;
  longBreakInterval: number; // sessions before long break

  // Actions
  start: () => void;
  pause: () => void;
  reset: () => void;
  tick: () => void;
  setMode: (mode: PomodoroMode) => void;
  completeSession: () => void;
  updateSetting: (key: string, value: number) => void;
}

export const usePomodoroStore = create<PomodoroState>()(
  persist(
    (set, get) => ({
      mode: "work",
      timeLeft: DURATIONS.work,
      isRunning: false,
      sessionsCompleted: 0,
      totalFocusTime: 0,

      workDuration: DURATIONS.work,
      shortBreakDuration: DURATIONS["short-break"],
      longBreakDuration: DURATIONS["long-break"],
      longBreakInterval: 4,

      start: () => set({ isRunning: true }),
      pause: () => set({ isRunning: false }),
      reset: () => {
        const { mode, workDuration, shortBreakDuration, longBreakDuration } = get();
        const dur =
          mode === "work"
            ? workDuration
            : mode === "short-break"
            ? shortBreakDuration
            : longBreakDuration;
        set({ isRunning: false, timeLeft: dur });
      },

      tick: () => {
        const state = get();
        if (!state.isRunning) return;

        if (state.timeLeft <= 1) {
          state.completeSession();
          return;
        }

        const addFocus = state.mode === "work" ? 1 : 0;
        set((s) => ({
          timeLeft: s.timeLeft - 1,
          totalFocusTime: s.totalFocusTime + addFocus,
        }));
      },

      completeSession: () => {
        const { mode, sessionsCompleted, longBreakInterval } = get();

        if (mode === "work") {
          const newSessions = sessionsCompleted + 1;
          const nextMode: PomodoroMode =
            newSessions % longBreakInterval === 0 ? "long-break" : "short-break";

          set((s) => ({
            isRunning: false,
            sessionsCompleted: newSessions,
            mode: nextMode,
            timeLeft:
              nextMode === "long-break"
                ? s.longBreakDuration
                : s.shortBreakDuration,
          }));
        } else {
          set((s) => ({
            isRunning: false,
            mode: "work",
            timeLeft: s.workDuration,
          }));
        }
      },

      setMode: (mode: PomodoroMode) => {
        const state = get();
        const dur =
          mode === "work"
            ? state.workDuration
            : mode === "short-break"
            ? state.shortBreakDuration
            : state.longBreakDuration;
        set({ mode, timeLeft: dur, isRunning: false });
      },

      updateSetting: (key: string, value: number) => {
        set({ [key]: value * 60 } as Partial<PomodoroState>);
        if (key === "workDuration" && get().mode === "work") {
          set({ timeLeft: value * 60 });
        }
      },
    }),
    {
      name: "cyber-bento-pomodoro",
      partialize: (s) => ({
        sessionsCompleted: s.sessionsCompleted,
        totalFocusTime: s.totalFocusTime,
        workDuration: s.workDuration,
        shortBreakDuration: s.shortBreakDuration,
        longBreakDuration: s.longBreakDuration,
        longBreakInterval: s.longBreakInterval,
      }),
    }
  )
);
