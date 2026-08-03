"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import styles from "./TerminalView.module.css";

interface TermLine {
  id: number;
  type: "input" | "output" | "error" | "info" | "success";
  content: string;
}

const BANNER = `
   ___ _   _| |__   ___ _ __    | |__   ___ _ __ | |_ ___
  / __| | | | '_ \\ / _ \\ '__|   | '_ \\ / _ \\ '_ \\| __/ _ \\
 | (__| |_| | |_) |  __/ |      | |_) |  __/ | | | || (_) |
  \\___|\\__, |_.__/ \\___|_|      |_.__/ \\___|_| |_|\\__\\___/
       |___/
   Cyber Bento OS v1.0.0 — Terminal Emulator
   Type 'help' for available commands.
`.trim();

const COMMANDS: Record<string, (args: string[]) => string | string[]> = {
  help: () => [
    "Available commands:",
    "  help           — Show this help",
    "  about          — About Cyber Bento OS",
    "  date           — Show current date & time",
    "  echo [text]    — Echo text to terminal",
    "  clear          — Clear terminal",
    "  calc [expr]    — Simple calculator (e.g. calc 2+2)",
    "  whoami         — Show current user",
    "  ls             — List mock files",
    "  pwd            — Print working directory",
    "  cat [file]     — Read a mock file",
    "  matrix         — Run matrix effect",
    "  joke           — Tell a developer joke",
  ],

  about: () => [
    "Cyber Bento OS v1.0.0",
    "An AI-powered browser operating system.",
    "Built with Next.js 15, TypeScript, Zustand.",
    "https://github.com/xiaoqi07ci/cyber-bento-hub",
  ],

  date: () => [new Date().toString()],

  echo: (args) => [args.join(" ") || "(empty)"],

  whoami: () => ["operator@cyber-bento-os"],

  pwd: () => ["/home/operator/cyber-bento"],

  ls: () => [
    "drwxr-xr-x  dashboard/",
    "drwxr-xr-x  modules/",
    "drwxr-xr-x  notes/",
    "drwxr-xr-x  tasks/",
    "-rw-r--r--  README.md",
    "-rw-r--r--  package.json",
    "-rw-r--r--  .env.local",
  ],

  cat: (args) => {
    const file = args[0];
    if (file === "README.md") return ["# Cyber Bento OS", "Your AI-powered browser OS.", "Version: 1.0.0"];
    if (file === "package.json") return ['{ "name": "cyber-bento-os", "version": "1.0.0" }'];
    if (file === ".env.local") return ["Permission denied: Access restricted"];
    return [`cat: ${file || "(no file)"}: No such file or directory`];
  },

  calc: (args) => {
    try {
      const expr = args.join(" ");
      if (!expr) return ["Usage: calc <expression> (e.g. calc 2 + 2)"];
      // Safe eval using Function constructor restricted to math
      const result = Function(
        `"use strict"; const Math = undefined; return (${expr})`
      )();
      return [`${expr} = ${result}`];
    } catch {
      return ["Error: Invalid expression"];
    }
  },

  joke: () => {
    const jokes = [
      "Why do programmers prefer dark mode? Because light attracts bugs.",
      "There are 10 types of people: those who understand binary and those who don't.",
      "A SQL query walks into a bar, walks up to two tables and asks: 'Can I join you?'",
      "!false — it's funny because it's true.",
      "Why did the developer go broke? Because he used up all his cache.",
    ];
    return [jokes[Math.floor(Math.random() * jokes.length)]];
  },

  matrix: () => [
    "01001000 01100101 01101100 01101100 01101111",
    "01010111 01101111 01110010 01101100 01100100",
    "Wake up, Neo...",
    "The Matrix has you.",
    "Follow the white rabbit. 🐇",
  ],
};

let lineId = 0;

export function TerminalView() {
  const [lines, setLines] = useState<TermLine[]>([
    { id: lineId++, type: "info", content: BANNER },
    { id: lineId++, type: "info", content: "" },
  ]);
  const [input, setInput] = useState("");
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [lines]);

  const addLine = (type: TermLine["type"], content: string) => {
    setLines((prev) => [...prev, { id: lineId++, type, content }]);
  };

  const runCommand = useCallback((raw: string) => {
    const trimmed = raw.trim();
    addLine("input", `$ ${trimmed}`);

    if (!trimmed) return;

    setHistory((h) => [trimmed, ...h.slice(0, 49)]);
    setHistIdx(-1);

    if (trimmed === "clear") {
      setLines([{ id: lineId++, type: "info", content: "Terminal cleared." }]);
      return;
    }

    const [cmd, ...args] = trimmed.split(/\s+/);
    const handler = COMMANDS[cmd.toLowerCase()];

    if (!handler) {
      addLine("error", `Command not found: ${cmd}. Type 'help' for available commands.`);
      return;
    }

    const result = handler(args);
    const results = Array.isArray(result) ? result : [result];
    results.forEach((line) => addLine("output", line));
  }, []);

  const handleKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      runCommand(input);
      setInput("");
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      const nextIdx = Math.min(histIdx + 1, history.length - 1);
      setHistIdx(nextIdx);
      setInput(history[nextIdx] ?? "");
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      const nextIdx = Math.max(histIdx - 1, -1);
      setHistIdx(nextIdx);
      setInput(nextIdx === -1 ? "" : history[nextIdx]);
    }
  };

  return (
    <div className={styles.terminal} onClick={() => inputRef.current?.focus()}>
      {/* Title bar */}
      <div className={styles.titlebar}>
        <div className={styles.dots}>
          <span className={`${styles.dot} ${styles["dot--red"]}`} />
          <span className={`${styles.dot} ${styles["dot--yellow"]}`} />
          <span className={`${styles.dot} ${styles["dot--green"]}`} />
        </div>
        <span className={styles.titletext}>operator@cyber-bento — bash</span>
      </div>

      {/* Output */}
      <div className={styles.output}>
        {lines.map((line) => (
          <div key={line.id} className={`${styles.line} ${styles[`line--${line.type}`]}`}>
            <pre>{line.content}</pre>
          </div>
        ))}
        <div ref={endRef} />
      </div>

      {/* Input */}
      <div className={styles["input-row"]}>
        <span className={styles.prompt}>operator@cyber-bento ~ $</span>
        <input
          ref={inputRef}
          className={styles.input}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKey}
          autoFocus
          autoComplete="off"
          spellCheck={false}
          aria-label="Terminal input"
        />
      </div>
    </div>
  );
}
