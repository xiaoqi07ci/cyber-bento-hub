"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  rectSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

import { useAppStore } from "@/core/stores/appStore";
import { useWidgetStore, type WidgetInstance } from "@/core/stores/widgetStore";
import { useThemeStore, THEME_PRESETS } from "@/core/stores/themeStore";
import { NAV_ITEMS, APP_NAME, APP_VERSION } from "@/lib/constants";
import { formatTime, formatDate } from "@/lib/dates";
import { playSound } from "@/lib/sounds";
import { cn } from "@/lib/cn";

// Widget components (dashboard)
import { ClockWidget } from "@/modules/clock/ClockWidget";
import { WeatherWidget } from "@/modules/weather/WeatherWidget";
import { LEDMatrixWidget } from "@/modules/led-matrix/LEDMatrixWidget";
import { TasksWidget } from "@/modules/tasks/TasksWidget";
import { NotesWidget } from "@/modules/notes/NotesWidget";
import { PomodoroWidget } from "@/modules/pomodoro/PomodoroWidget";
import { QuickLinksWidget } from "@/modules/links/QuickLinksWidget";
import { QuotesWidget } from "@/modules/quotes/QuotesWidget";
import { PixelArtWidget } from "@/modules/pixel-art/PixelArtWidget";

// Full-page view components
import { TasksView } from "@/modules/tasks/TasksView";
import { NotesView } from "@/modules/notes/NotesView";
import { PomodoroView } from "@/modules/pomodoro/PomodoroView";
import { CalendarView } from "@/modules/calendar/CalendarView";
import { HabitsView } from "@/modules/habits/HabitsView";
import { GithubView } from "@/modules/github/GithubView";
import { TerminalView } from "@/modules/terminal/TerminalView";
import { DevToolsView } from "@/modules/devtools/DevToolsView";
import { SettingsView } from "@/modules/settings/SettingsView";
import { ComingSoonView } from "@/core/shell/ComingSoonView";

import styles from "./AppShell.module.css";

// ---- Widget Component Registry ----
const WIDGET_COMPONENTS: Record<string, React.ComponentType> = {
  "system-clock": ClockWidget,
  weather: WeatherWidget,
  "led-matrix": LEDMatrixWidget,
  tasks: TasksWidget,
  notes: NotesWidget,
  pomodoro: PomodoroWidget,
  "quick-links": QuickLinksWidget,
  "focus-quotes": QuotesWidget,
  "pixel-art": PixelArtWidget,
};

const WIDGET_SPANS: Record<string, number> = {
  "led-matrix": 3,
  "focus-quotes": 2,
};

// ---- Sortable Widget Wrapper ----
function SortableWidget({
  widget,
  children,
}: {
  widget: WidgetInstance;
  children: React.ReactNode;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: widget.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const span = WIDGET_SPANS[widget.type] || 1;

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(
        styles["widget-card"],
        span === 2 && styles["widget-card--span-2"],
        span === 3 && styles["widget-card--span-3"],
        isDragging && styles["widget-card--dragging"]
      )}
    >
      <div className={styles["widget-card__header"]}>
        <span className={styles["widget-card__title"]}>
          {widget.type.replace(/-/g, " ")}
        </span>
        <div className={styles["widget-card__actions"]}>
          <button
            className={cn(
              styles["widget-card__action-btn"],
              styles["widget-card__drag"]
            )}
            {...attributes}
            {...listeners}
            aria-label="Drag widget"
          >
            ⋮⋮
          </button>
        </div>
      </div>
      {children}
    </div>
  );
}

// ---- Sidebar ----
function Sidebar() {
  const { sidebarCollapsed, setSidebarCollapsed, activeView, setActiveView, soundEnabled } =
    useAppStore();

  const categories = useMemo(() => {
    const map = new Map<string, typeof NAV_ITEMS[number][]>();
    NAV_ITEMS.forEach((item) => {
      const list = map.get(item.category) || [];
      list.push(item);
      map.set(item.category, list);
    });
    return map;
  }, []);

  const handleNavClick = (id: string) => {
    setActiveView(id);
    if (soundEnabled) playSound("click");
  };

  return (
    <aside
      className={cn(
        styles.sidebar,
        sidebarCollapsed && styles["sidebar--collapsed"]
      )}
    >
      <div className={styles.sidebar__header}>
        <div className={styles["sidebar__logo-icon"]}>⌬</div>
        {!sidebarCollapsed && (
          <span className={styles.sidebar__logo}>{APP_NAME}</span>
        )}
        <button
          className={styles.sidebar__toggle}
          onClick={() => {
            setSidebarCollapsed(!sidebarCollapsed);
            if (soundEnabled) playSound("click");
          }}
          aria-label={sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {sidebarCollapsed ? "▸" : "◂"}
        </button>
      </div>

      <nav className={styles.sidebar__nav}>
        {Array.from(categories.entries()).map(([cat, items]) => (
          <div key={cat} className={styles.sidebar__category}>
            {!sidebarCollapsed && (
              <div className={styles["sidebar__category-label"]}>{cat}</div>
            )}
            {items.map((item) => (
              <button
                key={item.id}
                className={cn(
                  styles.sidebar__item,
                  activeView === item.id && styles["sidebar__item--active"]
                )}
                onClick={() => handleNavClick(item.id)}
                title={sidebarCollapsed ? item.label : undefined}
              >
                <span className={styles["sidebar__item-icon"]}>
                  {item.icon}
                </span>
                {!sidebarCollapsed && (
                  <span className={styles["sidebar__item-label"]}>
                    {item.label}
                  </span>
                )}
              </button>
            ))}
          </div>
        ))}
      </nav>

      <div className={styles.sidebar__footer}>
        <div className={styles.sidebar__version}>
          {sidebarCollapsed ? "v1" : `v${APP_VERSION}`}
        </div>
      </div>
    </aside>
  );
}

// ---- Top Bar ----
function TopBar() {
  const [now, setNow] = useState(new Date());
  const { activeThemeId, setActiveTheme } = useThemeStore();
  const soundEnabled = useAppStore((s) => s.soundEnabled);
  const activeView = useAppStore((s) => s.activeView);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const { time } = formatTime(now);
  const [h, m, s] = time.split(":");
  const dateStr = formatDate(now);

  return (
    <header className={styles.topbar}>
      <div className={styles.topbar__left}>
        <span className={styles.topbar__breadcrumb}>
          {activeView.charAt(0).toUpperCase() + activeView.slice(1)}
        </span>
        <span
          className={styles.topbar__breadcrumb}
          style={{ color: "var(--color-text-dim)", fontSize: "var(--text-xs)" }}
        >
          {dateStr}
        </span>
      </div>

      <div className={styles.topbar__right}>
        <div className={styles["theme-picker"]}>
          {THEME_PRESETS.map((theme) => (
            <button
              key={theme.id}
              className={cn(
                styles["theme-dot"],
                activeThemeId === theme.id && styles["theme-dot--active"]
              )}
              style={{ backgroundColor: theme.colors.accent }}
              onClick={() => {
                setActiveTheme(theme.id);
                if (soundEnabled) playSound("click");
              }}
              title={theme.name}
              aria-label={`Switch to ${theme.name} theme`}
            />
          ))}
        </div>

        <div className={styles.topbar__clock}>
          {h}
          <span className={styles["topbar__clock-sep"]}>:</span>
          {m}
          <span className={styles["topbar__clock-sep"]}>:</span>
          {s}
        </div>
      </div>
    </header>
  );
}

// ---- Widget Grid ----
function WidgetGrid() {
  const { widgets, widgetOrder, reorderWidgets } = useWidgetStore();

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 8 },
    })
  );

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      reorderWidgets(active.id as string, over.id as string);
      playSound("click");
    }
  };

  // Get visible widgets in order
  const orderedWidgets = useMemo(() => {
    const visibleWidgets = widgets.filter((w) => w.isVisible);
    return widgetOrder
      .map((id) => visibleWidgets.find((w) => w.id === id))
      .filter(Boolean) as WidgetInstance[];
  }, [widgets, widgetOrder]);

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCenter}
      onDragEnd={handleDragEnd}
    >
      <SortableContext
        items={orderedWidgets.map((w) => w.id)}
        strategy={rectSortingStrategy}
      >
        <div className={styles["widget-grid"]}>
          {orderedWidgets.map((widget) => {
            const Component = WIDGET_COMPONENTS[widget.type];
            if (!Component) return null;

            return (
              <SortableWidget key={widget.id} widget={widget}>
                <Component />
              </SortableWidget>
            );
          })}
        </div>
      </SortableContext>
    </DndContext>
  );
}

// ---- View Router ----
// Routes the activeView state to the correct full-page component
function ViewRouter() {
  const activeView = useAppStore((s) => s.activeView);

  switch (activeView) {
    case "dashboard":
      return <WidgetGrid />;
    case "notes":
      return <NotesView />;
    case "tasks":
      return <TasksView />;
    case "calendar":
      return <CalendarView />;
    case "pomodoro":
      return <PomodoroView />;
    case "habits":
      return <HabitsView />;
    case "github":
      return <GithubView />;
    case "terminal":
      return <TerminalView />;
    case "devtools":
      return <DevToolsView />;
    case "settings":
      return <SettingsView />;
    case "ai":
      return (
        <ComingSoonView
          title="AI Chat"
          icon="🤖"
          description="Your AI-powered assistant is being trained. Soon you'll be able to chat, generate code, and get intelligent suggestions right from your dashboard."
        />
      );
    case "feeds":
      return (
        <ComingSoonView
          title="Intel Feed"
          icon="📡"
          description="A curated intelligence feed with tech news, dev updates, and personalized content is on its way."
        />
      );
    default:
      return <WidgetGrid />;
  }
}

// ---- Main AppShell ----
export function AppShell() {
  const sidebarCollapsed = useAppStore((s) => s.sidebarCollapsed);

  return (
    <div className={styles.shell}>
      <Sidebar />
      <main
        className={cn(
          styles.main,
          sidebarCollapsed && styles["main--sidebar-collapsed"]
        )}
      >
        <TopBar />
        <div className={styles.content}>
          <ViewRouter />
        </div>
      </main>
    </div>
  );
}
