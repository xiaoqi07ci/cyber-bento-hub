"use client";

import { useState } from "react";
import { useLinksStore, type QuickLink } from "./linksStore";
import styles from "./QuickLinksWidget.module.css";

export function QuickLinksWidget() {
  const { links, addLink, removeLink } = useLinksStore();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ title: "", url: "", icon: "🔗" });

  const handleSave = () => {
    if (!form.title.trim() || !form.url.trim()) return;
    const url = form.url.startsWith("http") ? form.url : `https://${form.url}`;
    addLink({ title: form.title.trim(), url, icon: form.icon, iconColor: "#00ffcc" });
    setForm({ title: "", url: "", icon: "🔗" });
    setShowForm(false);
  };

  return (
    <div className={styles.links}>
      <div className={styles.grid}>
        {links.map((link: QuickLink) => (
          <a
            key={link.id}
            className={styles["link-tile"]}
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            title={link.title}
          >
            <button
              className={styles["remove-btn"]}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                removeLink(link.id);
              }}
              aria-label={`Remove ${link.title}`}
            >
              ×
            </button>
            <span className={styles["link-icon"]}>{link.icon}</span>
            <span className={styles["link-label"]}>{link.title}</span>
          </a>
        ))}

        {links.length < 9 && (
          <button
            className={styles["add-tile"]}
            onClick={() => setShowForm(true)}
            aria-label="Add link"
          >
            <span className={styles["add-plus"]}>+</span>
            <span>Add</span>
          </button>
        )}
      </div>

      {showForm && (
        <div className={styles["add-form"]}>
          <input
            className={styles["form-input"]}
            placeholder="Label (e.g. GitHub)"
            value={form.title}
            onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            maxLength={20}
            autoFocus
          />
          <input
            className={styles["form-input"]}
            placeholder="URL (e.g. github.com)"
            value={form.url}
            onChange={(e) => setForm((f) => ({ ...f, url: e.target.value }))}
            onKeyDown={(e) => e.key === "Enter" && handleSave()}
          />
          <input
            className={styles["form-input"]}
            placeholder="Icon emoji (e.g. 🚀)"
            value={form.icon}
            onChange={(e) => setForm((f) => ({ ...f, icon: e.target.value }))}
            maxLength={4}
          />
          <div className={styles["form-row"]}>
            <button
              className={`${styles["form-btn"]} ${styles["form-btn--save"]}`}
              onClick={handleSave}
            >
              Save
            </button>
            <button
              className={`${styles["form-btn"]} ${styles["form-btn--cancel"]}`}
              onClick={() => setShowForm(false)}
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
