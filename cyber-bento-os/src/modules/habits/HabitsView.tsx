"use client";

import { useState, useEffect } from "react";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import styles from "./HabitsView.module.css";
import { cn } from "@/lib/cn";

// ---- Habit Store (local to this file for simplicity) ----
interface Habit {
  id: string;
  name: string;
  icon: string;
  color: string;
  completedDates: string[]; // YYYY-MM-DD strings
  createdAt: string;
}

interface HabitsState {
  habits: Habit[];
  addHabit: (name: string, icon: string, color: string) => void;
  removeHabit: (id: string) => void;
  toggleDay: (id: string, date: string) => void;
}

const HABIT_COLORS = ["#00ffcc", "#ff00aa", "#4d8bff", "#ff6600", "#00ff33", "#ff0055", "#ffaa00", "#9900ff"];

const useHabitsStore = create<HabitsState>()(
  persist(
    (set) => ({
      habits: [
        { id: "h1", name: "Morning Exercise", icon: "🏋️", color: HABIT_COLORS[0], completedDates: [], createdAt: new Date().toISOString() },
        { id: "h2", name: "Read for 30 min", icon: "📚", color: HABIT_COLORS[3], completedDates: [], createdAt: new Date().toISOString() },
        { id: "h3", name: "Drink 2L water", icon: "💧", color: HABIT_COLORS[2], completedDates: [], createdAt: new Date().toISOString() },
        { id: "h4", name: "Code for 1 hour", icon: "💻", color: HABIT_COLORS[1], completedDates: [], createdAt: new Date().toISOString() },
      ],

      addHabit: (name, icon, color) =>
        set((s) => ({
          habits: [
            ...s.habits,
            { id: `h-${Date.now()}`, name, icon, color, completedDates: [], createdAt: new Date().toISOString() },
          ],
        })),

      removeHabit: (id) =>
        set((s) => ({ habits: s.habits.filter((h) => h.id !== id) })),

      toggleDay: (id, date) =>
        set((s) => ({
          habits: s.habits.map((h) => {
            if (h.id !== id) return h;
            const done = h.completedDates.includes(date);
            return {
              ...h,
              completedDates: done
                ? h.completedDates.filter((d) => d !== date)
                : [...h.completedDates, date],
            };
          }),
        })),
    }),
    { name: "cyber-bento-habits" }
  )
);

function getLast7Days() {
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toISOString().split("T")[0];
  });
}

function getStreak(habit: Habit): number {
  let streak = 0;
  const today = new Date();
  for (let i = 0; i <= 365; i++) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const key = d.toISOString().split("T")[0];
    if (habit.completedDates.includes(key)) streak++;
    else break;
  }
  return streak;
}

export function HabitsView() {
  const { habits, addHabit, removeHabit, toggleDay } = useHabitsStore();
  const [form, setForm] = useState({ name: "", icon: "⭐", color: HABIT_COLORS[0] });
  const [showForm, setShowForm] = useState(false);
  const last7 = getLast7Days();
  const today = new Date().toISOString().split("T")[0];

  const handleAdd = () => {
    if (!form.name.trim()) return;
    addHabit(form.name.trim(), form.icon, form.color);
    setForm({ name: "", icon: "⭐", color: HABIT_COLORS[0] });
    setShowForm(false);
  };

  const completedToday = habits.filter((h) => h.completedDates.includes(today)).length;
  const rate = habits.length > 0 ? Math.round((completedToday / habits.length) * 100) : 0;

  return (
    <div className={styles.view}>
      <div className={styles.header}>
        <div>
          <h1 className={styles.title}>Habit Tracker</h1>
          <p className={styles.subtitle}>
            {completedToday}/{habits.length} completed today · {rate}% rate
          </p>
        </div>
        <button className={styles["add-btn"]} onClick={() => setShowForm(true)}>
          + New Habit
        </button>
      </div>

      {showForm && (
        <div className={styles["habit-form"]}>
          <input
            className={styles["form-input"]}
            placeholder="Habit name..."
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            autoFocus
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          />
          <input
            className={styles["form-input"]}
            placeholder="Icon emoji"
            value={form.icon}
            onChange={(e) => setForm((f) => ({ ...f, icon: e.target.value }))}
            maxLength={4}
            style={{ width: 80 }}
          />
          <div className={styles["color-row"]}>
            {HABIT_COLORS.map((c) => (
              <button
                key={c}
                className={cn(styles["color-btn"], form.color === c && styles["color-btn--active"])}
                style={{ backgroundColor: c }}
                onClick={() => setForm((f) => ({ ...f, color: c }))}
              />
            ))}
          </div>
          <div className={styles["form-actions"]}>
            <button className={styles["save-btn"]} onClick={handleAdd}>Save</button>
            <button className={styles["cancel-btn"]} onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        </div>
      )}

      {/* Table Header - days */}
      <div className={styles.table}>
        <div className={styles["table-header"]}>
          <div className={styles["col-name"]}>Habit</div>
          <div className={styles["col-streak"]}>Streak</div>
          {last7.map((d) => {
            const label = new Date(d + "T00:00:00").toLocaleDateString("en-US", { weekday: "short" });
            const isToday = d === today;
            return (
              <div key={d} className={cn(styles["col-day"], isToday && styles["col-day--today"])}>
                <span>{label}</span>
                <span className={styles["day-date"]}>{new Date(d + "T00:00:00").getDate()}</span>
              </div>
            );
          })}
          <div style={{ width: 32 }} />
        </div>

        {habits.map((habit) => {
          const streak = getStreak(habit);
          return (
            <div key={habit.id} className={styles["habit-row"]}>
              <div className={styles["col-name"]}>
                <span className={styles["habit-icon"]}>{habit.icon}</span>
                <span className={styles["habit-name"]}>{habit.name}</span>
              </div>
              <div className={styles["col-streak"]}>
                <span className={styles["streak-badge"]} style={{ borderColor: habit.color, color: habit.color }}>
                  🔥 {streak}
                </span>
              </div>
              {last7.map((d) => {
                const done = habit.completedDates.includes(d);
                return (
                  <div key={d} className={styles["col-day"]}>
                    <button
                      className={cn(styles["check-cell"], done && styles["check-cell--done"])}
                      style={done ? { backgroundColor: habit.color + "33", borderColor: habit.color } : {}}
                      onClick={() => toggleDay(habit.id, d)}
                      aria-label={`${done ? "Unmark" : "Mark"} ${habit.name} for ${d}`}
                    >
                      {done ? "✓" : ""}
                    </button>
                  </div>
                );
              })}
              <button
                className={styles["remove-btn"]}
                onClick={() => removeHabit(habit.id)}
                aria-label={`Remove ${habit.name}`}
              >
                ×
              </button>
            </div>
          );
        })}

        {habits.length === 0 && (
          <div className={styles.empty}>
            <span>No habits yet. Start building your routine!</span>
          </div>
        )}
      </div>
    </div>
  );
}
