"use client";

import { useState } from "react";
import { useTasksStore, type Task, type TaskStatus } from "@/modules/tasks/tasksStore";
import { cn } from "@/lib/cn";
import styles from "./TasksView.module.css";

const COLUMNS: { id: TaskStatus; label: string; icon: string; color: string }[] = [
  { id: "todo", label: "To Do", icon: "📋", color: "var(--color-text-muted)" },
  { id: "inprogress", label: "In Progress", icon: "⚡", color: "var(--color-warning)" },
  { id: "done", label: "Done", icon: "✅", color: "var(--color-success)" },
];

const PRIORITY_COLORS: Record<string, string> = {
  high: "var(--color-danger)",
  medium: "var(--color-warning)",
  low: "var(--color-success)",
};

function TaskCard({
  task,
  onStatusChange,
  onDelete,
}: {
  task: Task;
  onStatusChange: (id: string, status: TaskStatus) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div className={styles["task-card"]}>
      <div className={styles["task-card-header"]}>
        <span
          className={styles["task-priority"]}
          style={{ backgroundColor: PRIORITY_COLORS[task.priority] }}
          title={`Priority: ${task.priority}`}
        />
        <span className={styles["task-title"]}>{task.title}</span>
        <button
          className={styles["task-delete"]}
          onClick={() => onDelete(task.id)}
          aria-label="Delete task"
        >
          ×
        </button>
      </div>
      <div className={styles["task-card-footer"]}>
        <span className={styles["task-created"]}>
          {new Date(task.createdAt).toLocaleDateString()}
        </span>
        <select
          className={styles["status-select"]}
          value={task.status}
          onChange={(e) => onStatusChange(task.id, e.target.value as TaskStatus)}
        >
          {COLUMNS.map((c) => (
            <option key={c.id} value={c.id}>{c.label}</option>
          ))}
        </select>
      </div>
    </div>
  );
}

export function TasksView() {
  const { tasks, addTask, updateTaskStatus, deleteTask } = useTasksStore();
  const [newTitle, setNewTitle] = useState("");
  const [newPriority, setNewPriority] = useState<"low" | "medium" | "high">("medium");

  const handleAdd = () => {
    if (!newTitle.trim()) return;
    addTask(newTitle, newPriority);
    setNewTitle("");
  };

  return (
    <div className={styles.view}>
      <div className={styles.header}>
        <h1 className={styles.title}>Task Board</h1>
        <div className={styles["add-row"]}>
          <input
            className={styles.input}
            placeholder="Add a new task..."
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          />
          <select
            className={styles["priority-select"]}
            value={newPriority}
            onChange={(e) => setNewPriority(e.target.value as "low" | "medium" | "high")}
          >
            <option value="low">🟢 Low</option>
            <option value="medium">🟡 Medium</option>
            <option value="high">🔴 High</option>
          </select>
          <button className={styles["add-btn"]} onClick={handleAdd}>
            + Add Task
          </button>
        </div>
      </div>

      <div className={styles.board}>
        {COLUMNS.map((col) => {
          const colTasks = tasks.filter((t) => t.status === col.id);
          return (
            <div key={col.id} className={styles.column}>
              <div className={styles["col-header"]}>
                <span style={{ color: col.color }}>{col.icon}</span>
                <span className={styles["col-title"]}>{col.label}</span>
                <span className={styles["col-count"]}>{colTasks.length}</span>
              </div>
              <div className={styles["col-cards"]}>
                {colTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onStatusChange={updateTaskStatus}
                    onDelete={deleteTask}
                  />
                ))}
                {colTasks.length === 0 && (
                  <div className={styles["col-empty"]}>
                    No tasks here
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
