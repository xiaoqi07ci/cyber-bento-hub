"use client";

import { useState, useEffect } from "react";
import { formatTime, formatDate } from "@/lib/dates";
import styles from "./ClockWidget.module.css";

export function ClockWidget() {
  const [now, setNow] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const { time, period } = formatTime(now);
  const [h, m, s] = time.split(":");
  const dateStr = formatDate(now);
  const tz = Intl.DateTimeFormat().resolvedOptions().timeZone;

  return (
    <div className={styles.clock}>
      <div className={styles.scanline} aria-hidden="true" />
      <div className={styles.time} aria-label={`Current time: ${time} ${period}`}>
        <span>{h}</span>
        <span className={styles.sep}>:</span>
        <span>{m}</span>
        <span className={styles.sep}>:</span>
        <span>{s}</span>
        {period && <span className={styles.ampm}>{period}</span>}
      </div>
      <div className={styles.date}>{dateStr}</div>
      <div className={styles.timezone}>{tz}</div>
    </div>
  );
}
