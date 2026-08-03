/* ============================================
   Cyber Bento OS — Tasks Store
   ============================================
   Manages tasks with priority, due dates, tags,
   and kanban column support. Persisted to localStorage.
   ============================================ */

import { create } from "zustand";
import { persist } from "zustand/middleware";
import { emitEvent } from "@/core/events/EventBus";

export type TaskPriority = "low" | "medium" | "high";
export type TaskStatus = "todo" | "inprogress" | "done";

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  status: TaskStatus;
  priority: TaskPriority;
  createdAt: string;
  completedAt?: string;
  dueDate?: string;
  tags: string[];
}

interface TasksState {
  tasks: Task[];
  addTask: (title: string, priority?: TaskPriority) => Task;
  completeTask: (id: string) => void;
  deleteTask: (id: string) => void;
  updateTaskStatus: (id: string, status: TaskStatus) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  clearCompleted: () => void;
  getTasksByStatus: (status: TaskStatus) => Task[];
}

export const useTasksStore = create<TasksState>()(
  persist(
    (set, get) => ({
      tasks: [
        {
          id: "default-task-1",
          title: "Explore Cyber Bento OS",
          completed: false,
          status: "todo",
          priority: "high",
          createdAt: new Date().toISOString(),
          tags: ["onboarding"],
        },
        {
          id: "default-task-2",
          title: "Customize your dashboard",
          completed: false,
          status: "todo",
          priority: "medium",
          createdAt: new Date().toISOString(),
          tags: ["onboarding"],
        },
        {
          id: "default-task-3",
          title: "Try the Pomodoro timer",
          completed: false,
          status: "todo",
          priority: "low",
          createdAt: new Date().toISOString(),
          tags: ["productivity"],
        },
      ],

      addTask: (title: string, priority: TaskPriority = "medium") => {
        const task: Task = {
          id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
          title: title.trim(),
          completed: false,
          status: "todo",
          priority,
          createdAt: new Date().toISOString(),
          tags: [],
        };
        set((s) => ({ tasks: [task, ...s.tasks] }));
        emitEvent("task.created", { taskId: task.id, title: task.title });
        return task;
      },

      completeTask: (id: string) => {
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === id
              ? {
                  ...t,
                  completed: true,
                  status: "done" as TaskStatus,
                  completedAt: new Date().toISOString(),
                }
              : t
          ),
        }));
        emitEvent("task.completed", {
          taskId: id,
          completedAt: new Date().toISOString(),
        });
      },

      deleteTask: (id: string) => {
        set((s) => ({ tasks: s.tasks.filter((t) => t.id !== id) }));
        emitEvent("task.deleted", { taskId: id });
      },

      updateTaskStatus: (id: string, status: TaskStatus) => {
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === id
              ? {
                  ...t,
                  status,
                  completed: status === "done",
                  completedAt:
                    status === "done" ? new Date().toISOString() : undefined,
                }
              : t
          ),
        }));
      },

      updateTask: (id: string, updates: Partial<Task>) => {
        set((s) => ({
          tasks: s.tasks.map((t) =>
            t.id === id ? { ...t, ...updates } : t
          ),
        }));
      },

      clearCompleted: () => {
        set((s) => ({ tasks: s.tasks.filter((t) => !t.completed) }));
      },

      getTasksByStatus: (status: TaskStatus) => {
        return get().tasks.filter((t) => t.status === status);
      },
    }),
    { name: "cyber-bento-tasks" }
  )
);
