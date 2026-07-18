/* ============================================
   Cyber Bento OS — Utility: className merger
   ============================================ */

import { clsx, type ClassValue } from "clsx";

/**
 * Merge class names with conditional support.
 * Usage: cn("base", condition && "active", className)
 */
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}
