/* ============================================
   Cyber Bento OS — Widget Store (Zustand)
   ============================================
   Manages widget registry, grid layout, and
   widget instance state with localStorage persistence.
   ============================================ */

import { create } from "zustand";
import { persist } from "zustand/middleware";

// ---- Types ----

export interface WidgetSize {
  w: number; // grid columns
  h: number; // grid rows
}

export interface WidgetPosition {
  x: number; // grid column start
  y: number; // grid row start
}

export interface WidgetDefinition {
  type: string;
  displayName: string;
  icon: string;
  defaultSize: WidgetSize;
  minSize: WidgetSize;
  maxSize: WidgetSize;
  resizable: boolean;
  removable: boolean;
  category: "core" | "productivity" | "developer" | "intelligence" | "experience";
}

export interface WidgetInstance {
  id: string;
  type: string;
  position: WidgetPosition;
  size: WidgetSize;
  isVisible: boolean;
  config: Record<string, unknown>;
}

// ---- Default Layout ----

const DEFAULT_WIDGETS: WidgetInstance[] = [
  {
    id: "widget-clock-1",
    type: "system-clock",
    position: { x: 0, y: 0 },
    size: { w: 1, h: 1 },
    isVisible: true,
    config: { format: "24h", showDate: true },
  },
  {
    id: "widget-weather-1",
    type: "weather",
    position: { x: 1, y: 0 },
    size: { w: 1, h: 1 },
    isVisible: true,
    config: {},
  },
  {
    id: "widget-led-1",
    type: "led-matrix",
    position: { x: 0, y: 1 },
    size: { w: 3, h: 1 },
    isVisible: true,
    config: {},
  },
  {
    id: "widget-tasks-1",
    type: "tasks",
    position: { x: 2, y: 0 },
    size: { w: 1, h: 1 },
    isVisible: true,
    config: {},
  },
  {
    id: "widget-notes-1",
    type: "notes",
    position: { x: 0, y: 2 },
    size: { w: 1, h: 1 },
    isVisible: true,
    config: {},
  },
  {
    id: "widget-pomodoro-1",
    type: "pomodoro",
    position: { x: 1, y: 2 },
    size: { w: 1, h: 1 },
    isVisible: true,
    config: {},
  },
  {
    id: "widget-links-1",
    type: "quick-links",
    position: { x: 2, y: 2 },
    size: { w: 1, h: 1 },
    isVisible: true,
    config: {},
  },
  {
    id: "widget-quotes-1",
    type: "focus-quotes",
    position: { x: 0, y: 3 },
    size: { w: 2, h: 1 },
    isVisible: true,
    config: {},
  },
  {
    id: "widget-pixel-1",
    type: "pixel-art",
    position: { x: 2, y: 3 },
    size: { w: 1, h: 1 },
    isVisible: true,
    config: {},
  },
];

// ---- Store ----

interface WidgetState {
  widgets: WidgetInstance[];
  widgetOrder: string[]; // for drag-and-drop ordering

  // Actions
  addWidget: (type: string) => void;
  removeWidget: (id: string) => void;
  updateWidgetConfig: (id: string, config: Record<string, unknown>) => void;
  reorderWidgets: (activeId: string, overId: string) => void;
  toggleWidgetVisibility: (id: string) => void;
  resetLayout: () => void;
}

let nextWidgetId = 100;

export const useWidgetStore = create<WidgetState>()(
  persist(
    (set, get) => ({
      widgets: DEFAULT_WIDGETS,
      widgetOrder: DEFAULT_WIDGETS.map((w) => w.id),

      addWidget: (type: string) => {
        const id = `widget-${type}-${++nextWidgetId}`;
        const newWidget: WidgetInstance = {
          id,
          type,
          position: { x: 0, y: 99 },
          size: { w: 1, h: 1 },
          isVisible: true,
          config: {},
        };
        set((s) => ({
          widgets: [...s.widgets, newWidget],
          widgetOrder: [...s.widgetOrder, id],
        }));
      },

      removeWidget: (id: string) => {
        set((s) => ({
          widgets: s.widgets.filter((w) => w.id !== id),
          widgetOrder: s.widgetOrder.filter((wId) => wId !== id),
        }));
      },

      updateWidgetConfig: (id: string, config: Record<string, unknown>) => {
        set((s) => ({
          widgets: s.widgets.map((w) =>
            w.id === id ? { ...w, config: { ...w.config, ...config } } : w
          ),
        }));
      },

      reorderWidgets: (activeId: string, overId: string) => {
        set((s) => {
          const order = [...s.widgetOrder];
          const oldIndex = order.indexOf(activeId);
          const newIndex = order.indexOf(overId);
          if (oldIndex === -1 || newIndex === -1) return s;

          order.splice(oldIndex, 1);
          order.splice(newIndex, 0, activeId);

          return { widgetOrder: order };
        });
      },

      toggleWidgetVisibility: (id: string) => {
        set((s) => ({
          widgets: s.widgets.map((w) =>
            w.id === id ? { ...w, isVisible: !w.isVisible } : w
          ),
        }));
      },

      resetLayout: () => {
        set({
          widgets: DEFAULT_WIDGETS,
          widgetOrder: DEFAULT_WIDGETS.map((w) => w.id),
        });
      },
    }),
    {
      name: "cyber-bento-widgets",
    }
  )
);
