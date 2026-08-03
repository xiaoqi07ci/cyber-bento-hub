"use client";

import { useState } from "react";
import styles from "./CalendarView.module.css";
import { cn } from "@/lib/cn";

interface CalEvent {
  id: string;
  date: string; // YYYY-MM-DD
  title: string;
  color: string;
}

const DAYS_OF_WEEK = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const EVENT_COLORS = ["#00ffcc", "#ff00aa", "#4d8bff", "#ff6600", "#00ff33", "#ff0055"];

function getMonthDays(year: number, month: number) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  return { firstDay, daysInMonth };
}

export function CalendarView() {
  const today = new Date();
  const [current, setCurrent] = useState({ year: today.getFullYear(), month: today.getMonth() });
  const [events, setEvents] = useState<CalEvent[]>([
    {
      id: "ev-1",
      date: `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`,
      title: "Today — Start building Cyber Bento OS",
      color: EVENT_COLORS[0],
    },
  ]);
  const [selectedDay, setSelectedDay] = useState<number | null>(today.getDate());
  const [newEventTitle, setNewEventTitle] = useState("");

  const { firstDay, daysInMonth } = getMonthDays(current.year, current.month);
  const totalCells = Math.ceil((firstDay + daysInMonth) / 7) * 7;

  const monthKey = `${current.year}-${String(current.month + 1).padStart(2, "0")}`;
  const monthLabel = new Date(current.year, current.month, 1).toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const getEventsForDay = (day: number) => {
    const dateStr = `${current.year}-${String(current.month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    return events.filter((e) => e.date === dateStr);
  };

  const addEvent = () => {
    if (!newEventTitle.trim() || !selectedDay) return;
    const dateStr = `${current.year}-${String(current.month + 1).padStart(2, "0")}-${String(selectedDay).padStart(2, "0")}`;
    setEvents((prev) => [
      ...prev,
      {
        id: `ev-${Date.now()}`,
        date: dateStr,
        title: newEventTitle.trim(),
        color: EVENT_COLORS[Math.floor(Math.random() * EVENT_COLORS.length)],
      },
    ]);
    setNewEventTitle("");
  };

  const removeEvent = (id: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== id));
  };

  const navigate = (dir: -1 | 1) => {
    setCurrent((c) => {
      let m = c.month + dir;
      let y = c.year;
      if (m < 0) { m = 11; y--; }
      if (m > 11) { m = 0; y++; }
      return { year: y, month: m };
    });
    setSelectedDay(null);
  };

  const selectedDateStr = selectedDay
    ? `${current.year}-${String(current.month + 1).padStart(2, "0")}-${String(selectedDay).padStart(2, "0")}`
    : null;
  const selectedEvents = selectedDay ? getEventsForDay(selectedDay) : [];

  return (
    <div className={styles.view}>
      <div className={styles.calendar}>
        {/* Nav */}
        <div className={styles["cal-header"]}>
          <button className={styles["nav-btn"]} onClick={() => navigate(-1)}>‹</button>
          <span className={styles["month-label"]}>{monthLabel}</span>
          <button className={styles["nav-btn"]} onClick={() => navigate(1)}>›</button>
        </div>

        {/* Day headers */}
        <div className={styles["days-header"]}>
          {DAYS_OF_WEEK.map((d) => (
            <div key={d} className={styles["day-name"]}>{d}</div>
          ))}
        </div>

        {/* Grid */}
        <div className={styles.grid}>
          {Array.from({ length: totalCells }).map((_, i) => {
            const day = i - firstDay + 1;
            const isValid = day > 0 && day <= daysInMonth;
            const isToday =
              isValid &&
              day === today.getDate() &&
              current.month === today.getMonth() &&
              current.year === today.getFullYear();
            const isSelected = isValid && day === selectedDay;
            const dayEvents = isValid ? getEventsForDay(day) : [];

            return (
              <button
                key={i}
                className={cn(
                  styles["day-cell"],
                  !isValid && styles["day-cell--empty"],
                  isToday && styles["day-cell--today"],
                  isSelected && styles["day-cell--selected"]
                )}
                onClick={() => isValid && setSelectedDay(day)}
                disabled={!isValid}
              >
                {isValid && (
                  <>
                    <span className={styles["day-number"]}>{day}</span>
                    <div className={styles["event-dots"]}>
                      {dayEvents.slice(0, 3).map((ev) => (
                        <span
                          key={ev.id}
                          className={styles["event-dot"]}
                          style={{ backgroundColor: ev.color }}
                        />
                      ))}
                    </div>
                  </>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Day Panel */}
      <aside className={styles.panel}>
        {selectedDay ? (
          <>
            <div className={styles["panel-header"]}>
              <span className={styles["panel-date"]}>
                {new Date(current.year, current.month, selectedDay).toLocaleDateString("en-US", {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                })}
              </span>
            </div>

            <div className={styles["event-list"]}>
              {selectedEvents.length === 0 ? (
                <p className={styles["no-events"]}>No events. Add one below.</p>
              ) : (
                selectedEvents.map((ev) => (
                  <div key={ev.id} className={styles["event-item"]}>
                    <span
                      className={styles["event-color"]}
                      style={{ backgroundColor: ev.color }}
                    />
                    <span className={styles["event-title"]}>{ev.title}</span>
                    <button
                      className={styles["event-remove"]}
                      onClick={() => removeEvent(ev.id)}
                    >
                      ×
                    </button>
                  </div>
                ))
              )}
            </div>

            <div className={styles["add-event"]}>
              <input
                className={styles["event-input"]}
                placeholder="Add event..."
                value={newEventTitle}
                onChange={(e) => setNewEventTitle(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && addEvent()}
              />
              <button className={styles["event-add-btn"]} onClick={addEvent}>
                +
              </button>
            </div>
          </>
        ) : (
          <div className={styles["panel-empty"]}>
            <span className={styles["panel-empty-icon"]}>📅</span>
            <p>Select a day to view or add events</p>
          </div>
        )}
      </aside>
    </div>
  );
}
