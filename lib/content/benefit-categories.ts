// Benefit-category taxonomy — the client-facing presentation layer over the
// adaptation library. Ten plain, motivating categories; every one of the 36
// library entries (+ the fallback) maps to exactly one, keyed by the stable
// library `key` (NOT the display `adaptation` string, which may be reworded).
//
// Client-safe (intentionally NOT "server-only"): rendered on /c/* alongside
// adaptations.ts. We only re-present resolveAdaptation's output here — no
// resolver logic, no LLM, no fetch. Pure, total, deterministic.
//
// Spec: docs/research/modular-purpose-ui.md §1 + §1.1. Tints are the existing
// four-tone status palette + accent + two calm neutrals (never the discipline
// hues — discipline color is identity, not content). Icons are the existing
// lib/icons.tsx set, reused honestly (no new icons, no emoji).

import type { ComponentType } from "react";
import {
  IcDumbbell,
  IcTrophy,
  IcActivity,
  IcGrip,
  IcTarget,
  IcRefresh,
  IcClock,
  IcCheck,
  type IconProps,
} from "@/lib/icons";

/** The ten client-facing benefit categories. */
export type BenefitCategoryKey =
  | "muscle"
  | "strength"
  | "power"
  | "injury"
  | "engine"
  | "skill"
  | "mobility"
  | "bone"
  | "recovery"
  | "consistency";

export interface BenefitCategory {
  id: BenefitCategoryKey;
  /** 1-2 word chip label. Plain, motivating, never clinical. */
  label: string;
  /** An existing lib/icons.tsx Ic* component (inherits currentColor). */
  icon: ComponentType<IconProps>;
  /** Tint background token string, e.g. "var(--good-soft)". */
  tintBg: string;
  /** Tint ink token string (4.5:1 on tintBg), e.g. "var(--good-ink)". */
  tintInk: string;
  /**
   * Optional border token. The tint normally carries its own edge; the neutral
   * (process) categories need an explicit subtle border so they don't float.
   */
  tintBorder?: string;
  /** One short line shown only inside the expanded exercise detail. */
  meaning: string;
}

// The ten categories. Tint discipline (§1):
//   - "main event"  (strength, skill, mobility) → accent
//   - "long game / support" (injury, engine, bone) → calm info, never alarming
//   - "visibly rewarding" (muscle) → good
//   - "spicy / high-intent" (power) → warm warn hue (NOT a warning; risk-red is
//     reserved and never appears on this surface)
//   - "process, recede" (recovery, consistency) → neutral inset + subtle border
export const BENEFIT_CATEGORIES: Record<BenefitCategoryKey, BenefitCategory> = {
  muscle: {
    id: "muscle",
    label: "Muscle size",
    icon: IcDumbbell,
    tintBg: "var(--good-soft)",
    tintInk: "var(--good-ink)",
    meaning:
      "Building the muscle itself — size, and the strength that rides along with it.",
  },
  strength: {
    id: "strength",
    label: "Strength",
    icon: IcTrophy,
    tintBg: "var(--accent-soft)",
    tintInk: "var(--accent-ink)",
    meaning:
      "Top-end force — the foundation the rest of your training is built on.",
  },
  power: {
    id: "power",
    label: "Power & speed",
    icon: IcActivity,
    tintBg: "var(--warn-soft)",
    tintInk: "var(--warn-ink)",
    meaning:
      "How fast you produce force — the explosive gear steady work never reaches.",
  },
  injury: {
    id: "injury",
    label: "Injury-proofing",
    icon: IcGrip,
    tintBg: "var(--info-soft)",
    tintInk: "var(--info-ink)",
    meaning:
      "Tendons, connective tissue and load tolerance — the quiet work that keeps you robust.",
  },
  engine: {
    id: "engine",
    label: "Engine",
    icon: IcActivity,
    tintBg: "var(--info-soft)",
    tintInk: "var(--info-ink)",
    meaning:
      "Your aerobic base and work capacity — harder efforts feel easier, you recover faster.",
  },
  skill: {
    id: "skill",
    label: "Skill & control",
    icon: IcTarget,
    tintBg: "var(--accent-soft)",
    tintInk: "var(--accent-ink)",
    meaning:
      "Wiring the movement so it gets smoother, more efficient, more yours.",
  },
  mobility: {
    id: "mobility",
    label: "Mobility",
    icon: IcRefresh,
    tintBg: "var(--accent-soft)",
    tintInk: "var(--accent-ink)",
    meaning:
      "Usable range — strength in the positions you actually train through.",
  },
  bone: {
    id: "bone",
    label: "Bone strength",
    icon: IcGrip,
    tintBg: "var(--info-soft)",
    tintInk: "var(--info-ink)",
    meaning:
      "Signalling your bones to stay dense and strong — a decades-long investment.",
  },
  recovery: {
    id: "recovery",
    label: "Recovery",
    icon: IcClock,
    tintBg: "var(--bg-inset)",
    tintInk: "var(--fg-secondary)",
    tintBorder: "var(--border-subtle)",
    meaning:
      "Easy and rest days are when the adaptation actually happens.",
  },
  consistency: {
    id: "consistency",
    label: "Consistency",
    icon: IcCheck,
    tintBg: "var(--bg-inset)",
    tintInk: "var(--fg-secondary)",
    tintBorder: "var(--border-subtle)",
    meaning:
      "Showing up, repeated — the single biggest driver of long-term results.",
  },
};

// The §1.1 table, keyed by the stable library `key`. Total over all 36 entries.
// `general-effort` (the fallback) deliberately maps to null below via
// categoryForKey so callers suppress it from chips — it is not listed here.
const ADAPTATION_KEY_TO_CATEGORY: Record<string, BenefitCategoryKey> = {
  // Muscle size
  "hypertrophy-moderate-reps": "muscle",
  "hypertrophy-high-reps-pump": "muscle",
  "hypertrophy-volume-driver": "muscle",
  "lengthened-partials": "muscle",
  "drop-set-efficiency": "muscle",
  "mind-muscle-finisher": "muscle",
  // Strength
  "max-strength-heavy-single": "strength",
  "strength-low-reps": "strength",
  "pause-rep-positional": "strength",
  "pap-wave": "strength",
  // Power & speed
  "rfd-explosive-tempo": "power",
  "power-cluster": "power",
  "sprint-speed": "power",
  // Injury-proofing
  "tendon-stiffness": "injury",
  "tendon-isometric": "injury",
  "eccentric-tolerance": "injury",
  "tempo-eccentric-tut": "injury",
  "connective-prep": "injury",
  "carry-loaded": "injury",
  "core-bracing": "injury",
  // Skill & control
  "motor-learning-technique": "skill",
  "muscle-memory-myonuclei": "skill",
  "skill-conditioning-pacing": "skill",
  // Engine
  "aerobic-base-easy-run": "engine",
  "capillarisation-zone2": "engine",
  "work-capacity-circuit": "engine",
  "conditioning-amrap": "engine",
  "hiit-vo2": "engine",
  "lactate-threshold-tempo": "engine",
  "ftp-sweetspot": "engine",
  "vdot-quality": "engine",
  "hyrox-station-strength-endurance": "engine",
  // Mobility
  "mobility-full-rom": "mobility",
  // Bone strength
  "bone-mineral-density": "bone",
  // Recovery
  "easy-recovery-adaptation": "recovery",
  // Consistency
  "general-longevity-consistency": "consistency",
};

/**
 * The category for a library note `key`, or null for the `general-effort`
 * fallback (and any unmapped key) so callers can suppress it from chip rows.
 * Pure + total — mirrors the resolver's discipline.
 */
export function categoryForKey(noteKey: string): BenefitCategory | null {
  const id = ADAPTATION_KEY_TO_CATEGORY[noteKey];
  return id ? BENEFIT_CATEGORIES[id] : null;
}

/**
 * Rank resolved note `key`s into the top DISTINCT benefit categories, deduped by
 * category (two hypertrophy notes → one "Muscle size"), ordered by frequency
 * then first appearance. The `general-effort` fallback (→ null) is suppressed.
 * Pure + deterministic — shared by the session bar (logger) and the program bar
 * (client home), so both rank the same way.
 */
export function topCategoryIds(noteKeys: string[], limit = 4): BenefitCategoryKey[] {
  const counts = new Map<BenefitCategoryKey, { n: number; first: number }>();
  noteKeys.forEach((k, i) => {
    const c = categoryForKey(k);
    if (!c) return;
    const e = counts.get(c.id);
    if (e) e.n += 1;
    else counts.set(c.id, { n: 1, first: i });
  });
  return [...counts.entries()]
    .sort((a, b) => b[1].n - a[1].n || a[1].first - b[1].first)
    .slice(0, limit)
    .map(([id]) => id);
}
