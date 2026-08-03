"use client";

import styles from "./ComingSoonView.module.css";

interface ComingSoonViewProps {
  title: string;
  icon: string;
  description?: string;
}

export function ComingSoonView({ title, icon, description }: ComingSoonViewProps) {
  return (
    <div className={styles.view}>
      <div className={styles.container}>
        <div className={styles["glow-ring"]} aria-hidden="true" />
        <span className={styles.icon}>{icon}</span>
        <h1 className={styles.title}>{title}</h1>
        <p className={styles.description}>
          {description || "This module is under development. Stay tuned for updates."}
        </p>
        <div className={styles.badge}>COMING SOON</div>
        <div className={styles["scan-line"]} aria-hidden="true" />
      </div>
    </div>
  );
}
