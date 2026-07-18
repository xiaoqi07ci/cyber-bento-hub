/* ============================================
   Cyber Bento OS — Date Formatting Utilities
   ============================================ */

/**
 * Format time as HH:MM:SS with optional 12-hour mode.
 */
export function formatTime(
  date: Date,
  use12Hour: boolean = false
): { time: string; period?: string } {
  const h24 = date.getHours();
  const m = String(date.getMinutes()).padStart(2, "0");
  const s = String(date.getSeconds()).padStart(2, "0");

  if (use12Hour) {
    const period = h24 < 12 ? "AM" : "PM";
    const h12 = h24 % 12 || 12;
    return {
      time: `${String(h12).padStart(2, "0")}:${m}:${s}`,
      period,
    };
  }

  return { time: `${String(h24).padStart(2, "0")}:${m}:${s}` };
}

/**
 * Format date as "Saturday, July 19, 2026".
 */
export function formatDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

/**
 * Format a relative time like "2 hours ago", "in 5 minutes".
 */
export function formatRelativeTime(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);

  if (diffSec < 60) return "just now";
  if (diffMin < 60) return `${diffMin}m ago`;
  if (diffHr < 24) return `${diffHr}h ago`;
  if (diffDay < 7) return `${diffDay}d ago`;
  return formatDate(date);
}
