"use client";

import { useState, useRef } from "react";
import { useTasksStore, type TaskPriority } from "./tasksStore";
import styles from "./TasksWidget.module.css";
import { cn } from "@/lib/cn";

const PRIORITY_ORDER: TaskPriority[] = ["high", "medium", "low"];

export function TasksWidget() {
  const { tasks, addTask, completeTask, deleteTask, clearCompleted } =
    useTasksStore();
  const [inputValue, setInputValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);

  const pending = tasks.filter((t) => !t.completed);
  const done = tasks.filter((t) => t.completed);

  const handleAdd = () => {
    if (!inputValue.trim()) return;
    addTask(inputValue);
    setInputValue("");
    inputRef.current?.focus();
  };

  return (
    <div className={styles.tasks}>
      <div className={styles["add-row"]}>
        <input
          ref={inputRef}
          className={styles.input}
          placeholder="Add a task..."
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleAdd()}
          maxLength={120}
        />
        <button
          className={styles["add-btn"]}
          onClick={handleAdd}
          aria-label="Add task"
        >
          +
        </button>
      </div>

      {tasks.length === 0 ? (
        <div className={styles.empty}>
          <span className={styles["empty-icon"]}>✅</span>
          <span>All clear, operator!</span>
        </div>
      ) : (
        <div className={styles.list}>
          {/* Sort by priority then completion */}
          {[...tasks]
            .sort((a, b) => {
              if (a.completed !== b.completed)
                return a.completed ? 1 : -1;
              return (
                PRIORITY_ORDER.indexOf(a.priority) -
                PRIORITY_ORDER.indexOf(b.priority)
              );
            })
            .map((task) => (
              <div
                key={task.id}
                className={cn(
                  styles.task,
                  task.completed && styles["task--done"]
                )}
              >
                <button
                  className={styles.checkbox}
                  onClick={() => !task.completed && completeTask(task.id)}
                  aria-label={
                    task.completed ? "Task completed" : "Mark complete"
                  }
                >
                  {task.completed ? "✓" : ""}
                </button>

                <span
                  className={`${styles.priority} ${
                    styles[`priority--${task.priority}`]
                  }`}
                  title={`Priority: ${task.priority}`}
                />

                <span className={styles["task-title"]} title={task.title}>
                  {task.title}
                </span>

                <button
                  className={styles["delete-btn"]}
                  onClick={() => deleteTask(task.id)}
                  aria-label="Delete task"
                >
                  ×
                </button>
              </div>
            ))}
        </div>
      )}

      <div className={styles.footer}>
        <span className={styles.count}>
          {pending.length} pending · {done.length} done
        </span>
        {done.length > 0 && (
          <button
            className={styles["clear-btn"]}
            onClick={clearCompleted}
          >
            Clear done
          </button>
        )}
      </div>
    </div>
  );
}
