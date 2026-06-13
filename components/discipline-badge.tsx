import type { CSSProperties } from "react";
import type { Discipline } from "@/lib/types";

// Small color-coded chip identifying a client's (or program's) discipline.
// Ported from docs/REVISION/Metron/disciplines.jsx.

export function DisciplineBadge({
  discipline,
  size = "sm"
}: {
  discipline?: Discipline | null;
  size?: "xs" | "sm";
}) {
  if (!discipline) return null;
  const compact = size === "xs";
  // 14% alpha background derived from the discipline color.
  const bg = `${discipline.color}24`;
  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        padding: compact ? "2px 8px" : "3px 9px",
        borderRadius: 999,
        background: bg,
        color: discipline.color,
        fontSize: compact ? 10 : 11.5,
        fontWeight: 600,
        letterSpacing: 0,
        textTransform: "none",
        flexShrink: 0,
        whiteSpace: "nowrap"
      }}
    >
      <span
        style={{
          width: compact ? 5 : 6,
          height: compact ? 5 : 6,
          borderRadius: 999,
          background: discipline.color,
          flexShrink: 0
        }}
      />
      {discipline.short}
    </span>
  );
}

// Tiny line icon per discipline. Mirrors disciplines.jsx so the visual
// vocabulary stays consistent across native screens and the design canvas.
export function DisciplineIcon({
  id,
  size = 12,
  style
}: {
  id: string;
  size?: number;
  style?: CSSProperties;
}) {
  const stroke = "currentColor";
  const sw = 1.6;
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none" as const,
    stroke,
    strokeWidth: sw,
    strokeLinecap: "round" as const,
    strokeLinejoin: "round" as const,
    style
  };

  switch (id) {
    case "running":
      return (
        <svg {...common}>
          <path d="M14 5a2 2 0 1 1-4 0 2 2 0 0 1 4 0z" />
          <path d="M10 9l3 4 4 3M7 21l4-6 2 3-3 5M16 17l3 4M9 13L5 16" />
        </svg>
      );
    case "cycling":
      return (
        <svg {...common}>
          <circle cx="6" cy="16" r="4" />
          <circle cx="18" cy="16" r="4" />
          <path d="M6 16l4-8h4l4 8M14 8h2" />
        </svg>
      );
    case "hyrox":
      return (
        <svg {...common}>
          <path d="M4 6h16M4 12h16M4 18h16" />
        </svg>
      );
    case "functional":
      return (
        <svg {...common}>
          <path d="M7 4v16M17 4v16M3 8h4M3 16h4M17 8h4M17 16h4M7 12h10" />
        </svg>
      );
    case "team":
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12a9 9 0 0 1 18 0M12 3v18M5 7c3 2 11 2 14 0M5 17c3-2 11-2 14 0" />
        </svg>
      );
    case "general":
      return (
        <svg {...common}>
          <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
        </svg>
      );
    case "strength":
    default:
      return (
        <svg {...common}>
          <path d="M6.5 6.5L17.5 17.5M21 21l-1-1M3 3l1 1M18 22l4-4M2 6l4-4M3 10l7-7M14 21l7-7" />
          <path d="M9.5 14.5L14.5 9.5" />
        </svg>
      );
  }
}
