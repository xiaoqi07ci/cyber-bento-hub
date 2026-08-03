"use client";

import { useState, useRef, useCallback } from "react";
import { useNotesStore } from "@/modules/notes/notesStore";
import { formatRelativeTime } from "@/lib/dates";
import styles from "./NotesView.module.css";
import { cn } from "@/lib/cn";

export function NotesView() {
  const {
    notes,
    activeNoteId,
    addNote,
    deleteNote,
    updateNote,
    setActiveNote,
    pinNote,
  } = useNotesStore();

  const activeNote = notes.find((n) => n.id === activeNoteId);
  const [localContent, setLocalContent] = useState(activeNote?.content ?? "");
  const [localTitle, setLocalTitle] = useState(activeNote?.title ?? "");
  const [saved, setSaved] = useState(true);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleSelect = (id: string) => {
    const note = notes.find((n) => n.id === id);
    if (!note) return;
    setActiveNote(id);
    setLocalContent(note.content);
    setLocalTitle(note.title);
    setSaved(true);
  };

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
      }, 500);
    },
    [activeNoteId, updateNote]
  );

  const handleTitleChange = (val: string) => {
    setLocalTitle(val);
    if (activeNoteId) updateNote(activeNoteId, { title: val });
  };

  const sorted = [...notes].sort((a, b) => {
    if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
    return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
  });

  return (
    <div className={styles.view}>
      {/* Sidebar */}
      <aside className={styles.sidebar}>
        <div className={styles["sidebar-header"]}>
          <span className={styles["sidebar-title"]}>Notes</span>
          <button
            className={styles["new-btn"]}
            onClick={() => {
              const n = addNote();
              setLocalContent("");
              setLocalTitle(n.title);
            }}
          >
            + New
          </button>
        </div>
        <div className={styles["note-list"]}>
          {sorted.map((note) => (
            <button
              key={note.id}
              className={cn(
                styles["note-item"],
                activeNoteId === note.id && styles["note-item--active"]
              )}
              onClick={() => handleSelect(note.id)}
            >
              <div className={styles["note-item-header"]}>
                <span className={styles["note-item-title"]}>
                  {note.isPinned ? "📌 " : ""}
                  {note.title || "Untitled"}
                </span>
                <span className={styles["note-item-time"]}>
                  {formatRelativeTime(new Date(note.updatedAt))}
                </span>
              </div>
              <p className={styles["note-item-preview"]}>
                {note.content.slice(0, 60) || "Empty note"}
              </p>
            </button>
          ))}
        </div>
      </aside>

      {/* Editor */}
      <main className={styles.editor}>
        {activeNote ? (
          <>
            <div className={styles["editor-topbar"]}>
              <input
                className={styles["editor-title"]}
                value={localTitle}
                onChange={(e) => handleTitleChange(e.target.value)}
                placeholder="Note title..."
              />
              <div className={styles["editor-actions"]}>
                <button
                  className={styles["editor-btn"]}
                  onClick={() => activeNoteId && pinNote(activeNoteId)}
                  title={activeNote.isPinned ? "Unpin" : "Pin"}
                >
                  {activeNote.isPinned ? "📌" : "📍"}
                </button>
                <button
                  className={cn(styles["editor-btn"], styles["editor-btn--danger"])}
                  onClick={() => {
                    if (activeNoteId) deleteNote(activeNoteId);
                    setLocalContent("");
                    setLocalTitle("");
                  }}
                  title="Delete note"
                >
                  🗑
                </button>
              </div>
            </div>

            <textarea
              className={styles["editor-body"]}
              value={localContent}
              onChange={(e) => handleContentChange(e.target.value)}
              placeholder="Start writing... (Markdown supported)"
            />

            <div className={styles["editor-footer"]}>
              <span className={styles["editor-stat"]}>
                {localContent.split(/\s+/).filter(Boolean).length} words
              </span>
              <span className={styles["editor-stat"]}>
                {localContent.length} chars
              </span>
              <span
                className={cn(
                  styles["save-status"],
                  saved && styles["save-status--saved"]
                )}
              >
                {saved ? "✓ Saved" : "Saving..."}
              </span>
            </div>
          </>
        ) : (
          <div className={styles["editor-empty"]}>
            <span className={styles["editor-empty-icon"]}>📝</span>
            <p>Select a note or create a new one</p>
            <button
              className={styles["new-btn"]}
              onClick={() => addNote()}
            >
              + New Note
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
