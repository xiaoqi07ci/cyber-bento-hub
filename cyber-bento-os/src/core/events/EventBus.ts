/* ============================================
   Cyber Bento OS — Event Bus
   ============================================
   Typed publish/subscribe system for cross-module
   communication. Modules never access each other's
   state directly — they emit and listen to events.
   ============================================ */

type EventCallback<T = unknown> = (payload: T) => void;

interface EventBusInstance {
  on<T = unknown>(event: string, callback: EventCallback<T>): () => void;
  off(event: string, callback: EventCallback): void;
  emit<T = unknown>(event: string, payload: T): void;
  once<T = unknown>(event: string, callback: EventCallback<T>): () => void;
  clear(event?: string): void;
}

function createEventBus(): EventBusInstance {
  const listeners = new Map<string, Set<EventCallback>>();

  return {
    on<T = unknown>(event: string, callback: EventCallback<T>): () => void {
      if (!listeners.has(event)) {
        listeners.set(event, new Set());
      }
      listeners.get(event)!.add(callback as EventCallback);
      // Return unsubscribe function
      return () => {
        listeners.get(event)?.delete(callback as EventCallback);
      };
    },

    off(event: string, callback: EventCallback): void {
      listeners.get(event)?.delete(callback);
    },

    emit<T = unknown>(event: string, payload: T): void {
      listeners.get(event)?.forEach((cb) => {
        try {
          cb(payload);
        } catch (err) {
          console.error(`[EventBus] Error in handler for "${event}":`, err);
        }
      });
    },

    once<T = unknown>(event: string, callback: EventCallback<T>): () => void {
      const wrapper: EventCallback<T> = (payload) => {
        callback(payload);
        this.off(event, wrapper as EventCallback);
      };
      return this.on(event, wrapper);
    },

    clear(event?: string): void {
      if (event) {
        listeners.delete(event);
      } else {
        listeners.clear();
      }
    },
  };
}

// Singleton event bus instance
export const eventBus = createEventBus();

// ---- Typed Event Helpers ----

export interface CyberBentoEvents {
  // Task events
  "task.created": { taskId: string; title: string };
  "task.completed": { taskId: string; completedAt: string };
  "task.deleted": { taskId: string };

  // Note events
  "note.created": { noteId: string; title: string };
  "note.updated": { noteId: string };

  // Gamification events
  "xp.gained": { amount: number; source: string };
  "achievement.unlocked": { achievementId: string; title: string };
  "streak.updated": { streakType: string; count: number };

  // System events
  "theme.changed": { themeId: string };
  "widget.added": { widgetType: string };
  "widget.removed": { widgetId: string };
  "system.booted": {};
  "sound.play": { sound: string };
}

/**
 * Type-safe event emitter.
 * Usage: emitEvent("task.completed", { taskId: "abc", completedAt: new Date().toISOString() })
 */
export function emitEvent<K extends keyof CyberBentoEvents>(
  event: K,
  payload: CyberBentoEvents[K]
): void {
  eventBus.emit(event, payload);
}

/**
 * Type-safe event listener.
 * Usage: const unsub = onEvent("task.completed", (data) => console.log(data.taskId))
 */
export function onEvent<K extends keyof CyberBentoEvents>(
  event: K,
  callback: (payload: CyberBentoEvents[K]) => void
): () => void {
  return eventBus.on(event, callback as EventCallback);
}
