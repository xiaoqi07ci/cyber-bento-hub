/* ============================================
   Cyber Bento OS — Quick Links Store
   ============================================ */

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { DEFAULT_LINKS } from "@/lib/constants";

export interface QuickLink {
  id: string;
  title: string;
  url: string;
  icon: string;
  iconColor: string;
}

interface LinksState {
  links: QuickLink[];
  addLink: (link: Omit<QuickLink, "id">) => void;
  removeLink: (id: string) => void;
  updateLink: (id: string, updates: Partial<QuickLink>) => void;
  reorderLinks: (activeId: string, overId: string) => void;
}

export const useLinksStore = create<LinksState>()(
  persist(
    (set) => ({
      links: DEFAULT_LINKS as QuickLink[],

      addLink: (link) => {
        const newLink: QuickLink = {
          id: `link-${Date.now()}`,
          ...link,
        };
        set((s) => ({ links: [...s.links, newLink] }));
      },

      removeLink: (id) => {
        set((s) => ({ links: s.links.filter((l) => l.id !== id) }));
      },

      updateLink: (id, updates) => {
        set((s) => ({
          links: s.links.map((l) =>
            l.id === id ? { ...l, ...updates } : l
          ),
        }));
      },

      reorderLinks: (activeId, overId) => {
        set((s) => {
          const links = [...s.links];
          const from = links.findIndex((l) => l.id === activeId);
          const to = links.findIndex((l) => l.id === overId);
          if (from === -1 || to === -1) return s;
          const [item] = links.splice(from, 1);
          links.splice(to, 0, item);
          return { links };
        });
      },
    }),
    { name: "cyber-bento-links" }
  )
);
