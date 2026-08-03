"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import styles from "./PixelArtWidget.module.css";
import { cn } from "@/lib/cn";

const GRID_SIZE = 16;
const CELL_SIZE = 14;
const CANVAS_SIZE = GRID_SIZE * CELL_SIZE;

const PALETTE = [
  "#000000", "#ffffff", "#00ffcc", "#ff00aa",
  "#4d8bff", "#ff6600", "#00ff33", "#ff0055",
  "#ffaa00", "#9900ff", "#00ccff", "#ff4444",
];

type Tool = "draw" | "erase" | "fill";

function createEmptyGrid() {
  return Array.from({ length: GRID_SIZE }, () =>
    Array(GRID_SIZE).fill("transparent")
  );
}

function floodFill(
  grid: string[][],
  x: number,
  y: number,
  targetColor: string,
  fillColor: string
): string[][] {
  if (targetColor === fillColor) return grid;
  const newGrid = grid.map((row) => [...row]);
  const stack: [number, number][] = [[x, y]];

  while (stack.length) {
    const [cx, cy] = stack.pop()!;
    if (cx < 0 || cx >= GRID_SIZE || cy < 0 || cy >= GRID_SIZE) continue;
    if (newGrid[cy][cx] !== targetColor) continue;
    newGrid[cy][cx] = fillColor;
    stack.push([cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]);
  }
  return newGrid;
}

export function PixelArtWidget() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [grid, setGrid] = useState<string[][]>(createEmptyGrid);
  const [selectedColor, setSelectedColor] = useState(PALETTE[2]);
  const [tool, setTool] = useState<Tool>("draw");
  const isDrawingRef = useRef(false);

  const drawCanvas = useCallback((g: string[][]) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.clearRect(0, 0, CANVAS_SIZE, CANVAS_SIZE);

    // Grid lines
    ctx.strokeStyle = "rgba(255,255,255,0.05)";
    ctx.lineWidth = 0.5;
    for (let i = 0; i <= GRID_SIZE; i++) {
      ctx.beginPath();
      ctx.moveTo(i * CELL_SIZE, 0);
      ctx.lineTo(i * CELL_SIZE, CANVAS_SIZE);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(0, i * CELL_SIZE);
      ctx.lineTo(CANVAS_SIZE, i * CELL_SIZE);
      ctx.stroke();
    }

    // Cells
    g.forEach((row, gy) => {
      row.forEach((color, gx) => {
        if (color && color !== "transparent") {
          ctx.fillStyle = color;
          ctx.fillRect(gx * CELL_SIZE, gy * CELL_SIZE, CELL_SIZE, CELL_SIZE);
        }
      });
    });
  }, []);

  useEffect(() => {
    drawCanvas(grid);
  }, [grid, drawCanvas]);

  const getCell = (canvas: HTMLCanvasElement, e: MouseEvent | React.MouseEvent) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = CANVAS_SIZE / rect.width;
    const scaleY = CANVAS_SIZE / rect.height;
    const x = Math.floor(((e.clientX - rect.left) * scaleX) / CELL_SIZE);
    const y = Math.floor(((e.clientY - rect.top) * scaleY) / CELL_SIZE);
    return { x, y };
  };

  const applyTool = (x: number, y: number) => {
    if (x < 0 || x >= GRID_SIZE || y < 0 || y >= GRID_SIZE) return;

    if (tool === "fill") {
      setGrid((g) => floodFill(g, x, y, g[y][x], selectedColor));
    } else {
      const color = tool === "erase" ? "transparent" : selectedColor;
      setGrid((g) => {
        const next = g.map((r) => [...r]);
        next[y][x] = color;
        return next;
      });
    }
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLCanvasElement>) => {
    isDrawingRef.current = true;
    const { x, y } = getCell(e.currentTarget, e);
    applyTool(x, y);
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!isDrawingRef.current || tool === "fill") return;
    const { x, y } = getCell(e.currentTarget, e);
    applyTool(x, y);
  };

  const handleMouseUp = () => { isDrawingRef.current = false; };

  const handleExport = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = "pixel-art.png";
    link.href = canvas.toDataURL();
    link.click();
  };

  return (
    <div className={styles.pixel}>
      <div className={styles["canvas-wrap"]}>
        <canvas
          ref={canvasRef}
          className={styles.canvas}
          width={CANVAS_SIZE}
          height={CANVAS_SIZE}
          style={{ width: `${CANVAS_SIZE}px`, height: `${CANVAS_SIZE}px` }}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          aria-label="Pixel art canvas"
        />
      </div>

      <div className={styles.toolbar}>
        <div className={styles["color-picker-wrap"]}>
          {PALETTE.map((color) => (
            <button
              key={color}
              className={cn(
                styles["color-swatch"],
                selectedColor === color && styles["color-swatch--active"]
              )}
              style={{ backgroundColor: color, border: `2px solid ${color === "#000000" ? "rgba(255,255,255,0.2)" : "transparent"}` }}
              onClick={() => setSelectedColor(color)}
              aria-label={`Select color ${color}`}
            />
          ))}
        </div>

        <button
          className={cn(styles["tool-btn"], tool === "draw" && styles["tool-btn--active"])}
          onClick={() => setTool("draw")}
          title="Draw"
        >✏️</button>
        <button
          className={cn(styles["tool-btn"], tool === "erase" && styles["tool-btn--active"])}
          onClick={() => setTool("erase")}
          title="Erase"
        >🧹</button>
        <button
          className={cn(styles["tool-btn"], tool === "fill" && styles["tool-btn--active"])}
          onClick={() => setTool("fill")}
          title="Fill"
        >🪣</button>

        <div className={styles.actions}>
          <button className={styles["action-btn"]} onClick={handleExport} title="Export PNG">
            ↓ PNG
          </button>
          <button
            className={`${styles["action-btn"]} ${styles["action-btn--danger"]}`}
            onClick={() => setGrid(createEmptyGrid())}
            title="Clear canvas"
          >
            CLR
          </button>
        </div>
      </div>
    </div>
  );
}
