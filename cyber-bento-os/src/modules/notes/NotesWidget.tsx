"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useNotesStore } from "./notesStore";
import styles from "./NotesWidget.module.css";

export function NotesWidget() {
  const { notes, activeNoteId, getActiveNote, updateNote, setActiveNote } =
    useNotesStore();

  const activeNote = getActiveNote();
  const [localContent, setLocalContent] = useState(
    activeNote?.content ?? ""
  );
  const [localTitle, setLocalTitle] = useState(activeNote?.title ?? "");
  const [saved, setSaved] = useState(true);

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync local state when active note changes
  useEffect(() => {
    if (activeNote) {
      setLocalContent(activeNote.content);
      setLocalTitle(activeNote.title);
      setSaved(true);
    }
  }, [activeNoteId, activeNote?.content, activeNote?.title]); // eslint-disable-line

  const handleContentChange = useCallback(
    (val: string) => {
      setLocalContent(val);
      setSaved(false);

      if (debounceRef.current) clearTimeout(debounceRef.current);
      debounceRef.current = setTimeout(() => {
        if (activeNoteId) {
          updateNote(activeNoteId, { content: val });
          setSaved(true);
        }
      }, 600);
    },
    [activeNoteId, updateNote]
  );

  const handleTitleChange = useCallback(
    (val: string) => {
      setLocalTitle(val);
      if (activeNoteId) updateNote(activeNoteId, { title: val });
    },
    [activeNoteId, updateNote]
  );

  if (!activeNote) {
    return (
      <div className={styles.notes}>
        <p style={{ color: "var(--color-text-dim)", fontSize: "var(--text-sm)" }}>
          No note selected.
        </p>
      </div>
    );
  }

  return (
    <div className={styles.notes}>
      <input
        className={styles["title-input"]}
        value={localTitle}
        onChange={(e) => handleTitleChange(e.target.value)}
        placeholder="Note title..."
        maxLength={80}
      />
      <textarea
        className={styles.textarea}
        value={localContent}
        onChange={(e) => handleContentChange(e.target.value)}
        placeholder="Start typing your note here..."
        maxLength={10000}
      />
      <div className={styles.footer}>
        <span className={styles["char-count"]}>
          {localContent.length} / 10000
        </span>
        <span
          className={`${styles["save-status"]} ${
            saved ? styles["save-status--saved"] : ""
          }`}
        >
          <span className={styles["save-dot"]} />
          {saved ? "Saved" : "Saving..."}
        </span>
      </div>
    </div>
  );
}
