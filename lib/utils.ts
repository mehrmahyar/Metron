import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function initials(name: string) {
  return name
    .split(" ")
    .map((s) => s[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

const avatarPalette = ["#2A6F6B", "#8B5A2B", "#5B5BB3", "#9A4A6B", "#4A6B9A", "#6B9A4A"];
export function avatarColor(name: string) {
  return avatarPalette[(name.charCodeAt(0) || 0) % avatarPalette.length];
}

export type Tone = "good" | "warn" | "risk" | "info" | "muted" | "neutral";

export function toneVar(t: Tone) {
  switch (t) {
    case "good":
      return "var(--status-good)";
    case "warn":
      return "var(--status-warn)";
    case "risk":
      return "var(--status-risk)";
    case "info":
      return "var(--status-info)";
    case "muted":
      return "var(--fg-tertiary)";
    default:
      return "var(--fg-secondary)";
  }
}

export function formatDate(d: Date | string, opts?: Intl.DateTimeFormatOptions) {
  const date = typeof d === "string" ? new Date(d) : d;
  return new Intl.DateTimeFormat("en-US", opts ?? { month: "short", day: "numeric" }).format(date);
}

// Maps a client's primaryFlag value to a Badge tone + display label. Pure data,
// safe to import from server or client components.
export type FlagTone = "good" | "warn" | "risk" | "info" | "muted";
export function flagMeta(flag?: string | null): { tone: FlagTone; label: string } {
  switch (flag) {
    case "risk":
      return { tone: "risk", label: "Load risk" };
    case "warn":
      return { tone: "warn", label: "Watch" };
    case "good":
    case "ok":
      return { tone: "good", label: "On track" };
    case "info":
    case "review":
      return { tone: "info", label: "Review" };
    default:
      return { tone: "muted", label: "No data" };
  }
}
