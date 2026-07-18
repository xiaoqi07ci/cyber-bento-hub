/* ============================================
   Cyber Bento OS — Constants
   ============================================ */

export const APP_NAME = "Cyber Bento OS";
export const APP_VERSION = "1.0.0";

/** Boot sequence log messages */
export const BOOT_MESSAGES = [
  "Initializing kernel...",
  "Loading neural interface...",
  "Connecting to data streams...",
  "Mounting widget subsystem...",
  "Calibrating theme engine...",
  "Starting AI core...",
  "System ready.",
];

/** Developer quotes for Focus Zone (migrated from original) */
export const DEV_QUOTES = [
  "Code is read more often than it is written — invest in clarity, not in cleverness.",
  "First make it work. Then make it right. Then make it fast.",
  "One good commit is better than ten 'temporary' hacks in your head.",
  "Debugging is like being a detective — and you're almost always the culprit.",
  "Programming is not about memorizing syntax, but about decomposing tasks.",
  "Today's 'you' will thank yesterday's 'you' for clear variable names.",
  "A production error teaches faster than any course.",
  "Complexity grows exponentially. Simplify before it's too late.",
  "The best code is no code at all. Every line has a cost.",
  "Make it work, make it right, make it fast — in that order.",
  "Software is a great combination of artistry and engineering.",
  "The only way to go fast is to go well.",
  "Perfection is achieved not when there is nothing more to add, but when there is nothing left to take away.",
  "Talk is cheap. Show me the code.",
  "Any fool can write code that a computer can understand. Good programmers write code that humans can understand.",
];

/** LED Matrix presets (migrated from original) */
export const LED_PRESETS = {
  matrix: {
    text: "FOLLOW THE WHITE RABBIT //",
    color: "#00ff33",
    font: "'Courier New', monospace",
    speed: 8,
    size: 4,
  },
  cyber: {
    text: "NIGHT CITY NIGHTS 🔥",
    color: "#fcee0a",
    font: "'Impact', sans-serif",
    speed: 16,
    size: 6,
  },
  danger: {
    text: "CRITICAL ALERT ⚠️ SYSTEM OVERLOAD //",
    color: "#ff0055",
    font: "system-ui, sans-serif",
    speed: 20,
    size: 5,
  },
} as const;

/** Default quick links (migrated from original) */
export const DEFAULT_LINKS = [
  { id: "1", title: "SoloLearn", url: "https://www.sololearn.com", icon: "</>", iconColor: "#1cb0f6" },
  { id: "2", title: "GitHub", url: "https://github.com", icon: "◇", iconColor: "#333" },
  { id: "3", title: "YouTube", url: "https://www.youtube.com", icon: "▶", iconColor: "#ff0000" },
];

/** Navigation items for sidebar */
export const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: "⌘", category: "core" },
  { id: "notes", label: "Notes", icon: "📝", category: "productivity" },
  { id: "tasks", label: "Tasks", icon: "✅", category: "productivity" },
  { id: "calendar", label: "Calendar", icon: "📅", category: "productivity" },
  { id: "pomodoro", label: "Pomodoro", icon: "🍅", category: "productivity" },
  { id: "habits", label: "Habits", icon: "🎯", category: "productivity" },
  { id: "github", label: "GitHub", icon: "⬡", category: "developer" },
  { id: "terminal", label: "Terminal", icon: "▸_", category: "developer" },
  { id: "devtools", label: "Dev Tools", icon: "🔧", category: "developer" },
  { id: "ai", label: "AI Chat", icon: "🤖", category: "intelligence" },
  { id: "feeds", label: "Intel Feed", icon: "📡", category: "intelligence" },
  { id: "settings", label: "Settings", icon: "⚙", category: "system" },
] as const;
