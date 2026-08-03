"use client";

import { useState } from "react";
import styles from "./DevToolsView.module.css";
import { cn } from "@/lib/cn";

type ActiveTool = "json" | "base64" | "qr" | "color" | "hash";

const TOOL_TABS: { id: ActiveTool; label: string; icon: string }[] = [
  { id: "json", label: "JSON Formatter", icon: "{ }" },
  { id: "base64", label: "Base64", icon: "B64" },
  { id: "color", label: "Color Picker", icon: "🎨" },
  { id: "hash", label: "Hash/UUID", icon: "#" },
];

// ---- JSON Formatter ----
function JsonTool() {
  const [input, setInput] = useState('{"name":"Cyber Bento OS","version":"1.0.0","ai":true}');
  const [output, setOutput] = useState("");
  const [error, setError] = useState("");

  const format = () => {
    try {
      const parsed = JSON.parse(input);
      setOutput(JSON.stringify(parsed, null, 2));
      setError("");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Invalid JSON");
      setOutput("");
    }
  };

  const minify = () => {
    try {
      const parsed = JSON.parse(input);
      setOutput(JSON.stringify(parsed));
      setError("");
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Invalid JSON");
    }
  };

  return (
    <div className={styles["tool-panel"]}>
      <div className={styles["tool-row"]}>
        <div className={styles["half-pane"]}>
          <div className={styles["pane-label"]}>Input JSON</div>
          <textarea
            className={styles.textarea}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder='{"key": "value"}'
            rows={16}
          />
        </div>
        <div className={styles["half-pane"]}>
          <div className={styles["pane-label"]}>
            Output
            {error && <span className={styles.error}> ⚠ {error}</span>}
          </div>
          <textarea
            className={cn(styles.textarea, styles["textarea--output"])}
            value={output}
            readOnly
            rows={16}
            onClick={(e) => {
              const el = e.currentTarget;
              el.select();
              navigator.clipboard.writeText(output);
            }}
            placeholder="Formatted output..."
          />
        </div>
      </div>
      <div className={styles["action-bar"]}>
        <button className={styles["tool-btn"]} onClick={format}>Format ↕</button>
        <button className={styles["tool-btn"]} onClick={minify}>Minify ⇔</button>
        <button className={styles["tool-btn"]} onClick={() => { setInput(""); setOutput(""); setError(""); }}>Clear</button>
      </div>
    </div>
  );
}

// ---- Base64 ----
function Base64Tool() {
  const [input, setInput] = useState("Hello, Cyber Bento OS!");
  const [mode, setMode] = useState<"encode" | "decode">("encode");

  const result = (() => {
    try {
      if (mode === "encode") return btoa(unescape(encodeURIComponent(input)));
      return decodeURIComponent(escape(atob(input)));
    } catch {
      return "⚠ Invalid input for decode";
    }
  })();

  return (
    <div className={styles["tool-panel"]}>
      <div className={styles["mode-toggle"]}>
        <button
          className={cn(styles["toggle-btn"], mode === "encode" && styles["toggle-btn--active"])}
          onClick={() => setMode("encode")}
        >
          Encode
        </button>
        <button
          className={cn(styles["toggle-btn"], mode === "decode" && styles["toggle-btn--active"])}
          onClick={() => setMode("decode")}
        >
          Decode
        </button>
      </div>
      <div className={styles["tool-row"]}>
        <div className={styles["half-pane"]}>
          <div className={styles["pane-label"]}>Input</div>
          <textarea
            className={styles.textarea}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            rows={10}
          />
        </div>
        <div className={styles["half-pane"]}>
          <div className={styles["pane-label"]}>Result (click to copy)</div>
          <textarea
            className={cn(styles.textarea, styles["textarea--output"])}
            value={result}
            readOnly
            rows={10}
            onClick={(e) => { e.currentTarget.select(); navigator.clipboard.writeText(result); }}
          />
        </div>
      </div>
    </div>
  );
}

// ---- Color Picker ----
function ColorTool() {
  const [hex, setHex] = useState("#00ffcc");
  const r = parseInt(hex.slice(1, 3), 16);
  const g = parseInt(hex.slice(3, 5), 16);
  const b = parseInt(hex.slice(5, 7), 16);
  const rgb = `rgb(${r}, ${g}, ${b})`;
  const hsl = (() => {
    const nr = r / 255, ng = g / 255, nb = b / 255;
    const max = Math.max(nr, ng, nb), min = Math.min(nr, ng, nb);
    let h = 0, s = 0;
    const l = (max + min) / 2;
    if (max !== min) {
      const d = max - min;
      s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
      switch (max) {
        case nr: h = ((ng - nb) / d + (ng < nb ? 6 : 0)) / 6; break;
        case ng: h = ((nb - nr) / d + 2) / 6; break;
        case nb: h = ((nr - ng) / d + 4) / 6; break;
      }
    }
    return `hsl(${Math.round(h * 360)}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`;
  })();

  return (
    <div className={styles["color-tool"]}>
      <div className={styles["color-swatch"]} style={{ backgroundColor: hex }} />
      <input type="color" value={hex} onChange={(e) => setHex(e.target.value)} className={styles["color-native"]} />
      <div className={styles["color-values"]}>
        {[["HEX", hex], ["RGB", rgb], ["HSL", hsl]].map(([label, val]) => (
          <div key={label} className={styles["color-value"]}>
            <span className={styles["cv-label"]}>{label}</span>
            <code
              className={styles["cv-code"]}
              onClick={() => navigator.clipboard.writeText(val)}
              title="Click to copy"
            >
              {val}
            </code>
          </div>
        ))}
      </div>
    </div>
  );
}

// ---- Hash / UUID ----
function HashTool() {
  const [uuid, setUuid] = useState(() => generateUUID());

  function generateUUID() {
    return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, (c) => {
      const r = (Math.random() * 16) | 0;
      return (c === "x" ? r : (r & 0x3) | 0x8).toString(16);
    });
  }

  const [timestamp] = useState(Date.now().toString());
  const unixTs = Math.floor(Date.now() / 1000).toString();

  return (
    <div className={styles["hash-tool"]}>
      <div className={styles["hash-item"]}>
        <div className={styles["hash-label"]}>UUID v4</div>
        <div className={styles["hash-row"]}>
          <code className={styles["hash-code"]}>{uuid}</code>
          <button className={styles["copy-btn"]} onClick={() => navigator.clipboard.writeText(uuid)}>Copy</button>
          <button className={styles["regen-btn"]} onClick={() => setUuid(generateUUID())}>↺ New</button>
        </div>
      </div>
      <div className={styles["hash-item"]}>
        <div className={styles["hash-label"]}>Unix Timestamp (now)</div>
        <div className={styles["hash-row"]}>
          <code className={styles["hash-code"]}>{unixTs}</code>
          <button className={styles["copy-btn"]} onClick={() => navigator.clipboard.writeText(unixTs)}>Copy</button>
        </div>
      </div>
      <div className={styles["hash-item"]}>
        <div className={styles["hash-label"]}>ISO 8601 (now)</div>
        <div className={styles["hash-row"]}>
          <code className={styles["hash-code"]}>{new Date().toISOString()}</code>
          <button className={styles["copy-btn"]} onClick={() => navigator.clipboard.writeText(new Date().toISOString())}>Copy</button>
        </div>
      </div>
    </div>
  );
}

export function DevToolsView() {
  const [activeTool, setActiveTool] = useState<ActiveTool>("json");

  return (
    <div className={styles.view}>
      <div className={styles.header}>
        <h1 className={styles.title}>🔧 Dev Tools</h1>
        <div className={styles.tabs}>
          {TOOL_TABS.map((t) => (
            <button
              key={t.id}
              className={cn(styles.tab, activeTool === t.id && styles["tab--active"])}
              onClick={() => setActiveTool(t.id)}
            >
              <span className={styles["tab-icon"]}>{t.icon}</span>
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className={styles.body}>
        {activeTool === "json" && <JsonTool />}
        {activeTool === "base64" && <Base64Tool />}
        {activeTool === "color" && <ColorTool />}
        {activeTool === "hash" && <HashTool />}
      </div>
    </div>
  );
}
