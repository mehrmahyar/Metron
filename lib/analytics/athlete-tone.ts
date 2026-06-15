// Athlete tone softening — the single source of truth for "the client surface
// never shames." The engine's tone is preserved for the coach (who needs the
// `warn`/`risk` triage signal); for the athlete we soften the grade-bearing
// tones to a calm, informational read so a flagged pillar reads as "worth a
// look" (blue) rather than a red "you're failing" grade.
//
// Pure + client-safe by design (no `import "server-only"`): the constellation
// hero, the home pillar tiles, the /c/progress grid, and the per-pillar
// drilldown all import this so there is exactly one place the rule lives.

import type { Tone } from "./types";

/**
 * Soften an engine tone for any client-facing surface.
 * `warn`/`risk` → `info`; `good`/`info`/`muted` pass through unchanged.
 */
export function softenTone(tone: Tone): Tone {
  if (tone === "warn" || tone === "risk") return "info";
  return tone;
}

/**
 * The CSS variable a softened tone maps to. `good` keeps the one "win" color,
 * `muted` is the "not enough data" grey, everything else (the softened
 * warn/risk and native info) reads as calm informational blue. Never returns a
 * risk-red or alarm-amber token — that is the whole point.
 */
export function athleteToneColor(tone: Tone): string {
  const softened = softenTone(tone);
  if (softened === "good") return "var(--good)";
  if (softened === "muted") return "var(--fg-tertiary)";
  return "var(--info)";
}
