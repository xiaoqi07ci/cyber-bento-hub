"use client";

import { useRef, useEffect, useState } from "react";
import { LED_PRESETS } from "@/lib/constants";
import styles from "./LEDMatrixWidget.module.css";

type PresetKey = keyof typeof LED_PRESETS;

interface LEDConfig {
  text: string;
  color: string;
  font: string;
  speed: number;
  size: number;
}

export function LEDMatrixWidget() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animRef = useRef<number>(0);
  const xRef = useRef<number>(0);
  const [activePreset, setActivePreset] = useState<PresetKey>("matrix");
  const [config, setConfig] = useState<LEDConfig>(LED_PRESETS.matrix);
  const [inputText, setInputText] = useState("");

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    // Scale canvas for crisp rendering
    const dpr = window.devicePixelRatio || 1;
    const W = canvas.offsetWidth;
    const H = 60;
    canvas.width = W * dpr;
    canvas.height = H * dpr;
    ctx.scale(dpr, dpr);

    let x = xRef.current;

    const animate = () => {
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, W, H);

      // Neon text glow
      ctx.shadowBlur = 14;
      ctx.shadowColor = config.color;
      ctx.fillStyle = config.color;
      ctx.font = `bold ${config.size * 4}px ${config.font}`;
      ctx.textBaseline = "middle";
      ctx.fillText(config.text, x, H / 2);

      const textWidth = ctx.measureText(config.text).width;

      x -= config.speed * 0.5;
      if (x < -textWidth) x = W;
      xRef.current = x;

      animRef.current = requestAnimationFrame(animate);
    };

    animRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animRef.current);
  }, [config]);

  const handlePreset = (key: PresetKey) => {
    setActivePreset(key);
    setConfig(LED_PRESETS[key]);
    xRef.current = 0;
  };

  const handleApply = () => {
    if (inputText.trim()) {
      setConfig((c) => ({ ...c, text: inputText.trim() }));
      xRef.current = 0;
    }
  };

  return (
    <div className={styles.led}>
      <div className={styles["canvas-wrap"]}>
        <canvas ref={canvasRef} className={styles.canvas} aria-label="LED Marquee" />
        <div className={styles.scanlines} aria-hidden="true" />
      </div>

      <div className={styles.controls}>
        <div className={styles.presets}>
          {(Object.keys(LED_PRESETS) as PresetKey[]).map((key) => (
            <button
              key={key}
              className={`${styles["preset-btn"]} ${
                activePreset === key ? styles["preset-btn--active"] : ""
              }`}
              onClick={() => handlePreset(key)}
            >
              {key.toUpperCase()}
            </button>
          ))}
        </div>

        <div className={styles["input-row"]}>
          <input
            className={styles["text-input"]}
            placeholder="Custom text..."
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleApply()}
            maxLength={80}
          />
          <button className={styles["apply-btn"]} onClick={handleApply}>
            SET
          </button>
        </div>
      </div>
    </div>
  );
}
