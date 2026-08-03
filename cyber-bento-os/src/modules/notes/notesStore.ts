/* ============================================
   Cyber Bento OS — Notes Store
   ============================================
   Multi-note system with tags, pinning, and
   LocalStorage persistence.
   ============================================ */

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { emitEvent } from "@/core/events/EventBus";

export interface Note {
  id: string;
  title: string;
  content: string;
  tags: string[];
  isPinned: boolean;
  color: string; // accent color key
  createdAt: string;
  updatedAt: string;
}

const NOTE_COLORS = ["default", "cyan", "purple", "orange", "green"] as const;
export type NoteColor = (typeof NOTE_COLORS)[number];

interface NotesState {
  notes: Note[];
  activeNoteId: string | null;
  addNote: (title?: string) => Note;
  updateNote: (id: string, updates: Partial<Omit<Note, "id" | "createdAt">>) => void;
  deleteNote: (id: string) => void;
  pinNote: (id: string) => void;
  setActiveNote: (id: string | null) => void;
  getActiveNote: () => Note | null;
}

export const useNotesStore = create<NotesState>()(
  persist(
    (set, get) => ({
      notes: [
        {
          id: "note-welcome",
          title: "Welcome to Cyber Bento OS 🚀",
          content:
            "This is your personal command center.\n\nStart organizing your thoughts here. This note auto-saves as you type.\n\n## Getting Started\n- Use the sidebar to navigate modules\n- Drag widgets to rearrange your dashboard\n- Switch themes in the top bar\n\n**Good luck, operator.**",
          tags: ["welcome", "getting-started"],
          isPinned: true,
          color: "default",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        },
      ],
      activeNoteId: "note-welcome",

      addNote: (title = "Untitled Note") => {
        const note: Note = {
          id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          title,
          content: "",
          tags: [],
          isPinned: false,
          color: "default",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };
        set((s) => ({
          notes: [note, ...s.notes],
          activeNoteId: note.id,
        }));
        emitEvent("note.created", { noteId: note.id, title: note.title });
        return note;
      },

      updateNote: (id, updates) => {
        set((s) => ({
          notes: s.notes.map((n) =>
            n.id === id
              ? { ...n, ...updates, updatedAt: new Date().toISOString() }
              : n
          ),
        }));
        emitEvent("note.updated", { noteId: id });
      },

      deleteNote: (id) => {
        const { notes, activeNoteId } = get();
        const remaining = notes.filter((n) => n.id !== id);
        set({
          notes: remaining,
          activeNoteId:
            activeNoteId === id ? (remaining[0]?.id ?? null) : activeNoteId,
        });
      },

      pinNote: (id) => {
        set((s) => ({
          notes: s.notes.map((n) =>
            n.id === id ? { ...n, isPinned: !n.isPinned } : n
          ),
        }));
      },

      setActiveNote: (id) => set({ activeNoteId: id }),

      getActiveNote: () => {
        const { notes, activeNoteId } = get();
        return notes.find((n) => n.id === activeNoteId) ?? null;
      },
    }),
    { name: "cyber-bento-notes" }
  )
);
