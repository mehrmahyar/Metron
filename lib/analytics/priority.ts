// Deterministic priority-queue scoring.
//
// Replaces the hand-curated `Priority` demo rows on the coach Home. Computes a
// per-client attention score from real logged data using the existing metric
// primitives (acwr, wellbeing, adherence) + raw check-in signals.
//
// NO LLM, NO third-party API. The "why" sentence is template-built from the
// dominant score component. Weights live in PRIORITY_WEIGHTS (T-10 will make
// them coach-tunable).

import "server-only";

import { loadAnalyticsContext, loadCoachClientIds } from "./loaders";
import { acwr } from "./metrics/acwr";
import { wellbeing } from "./metrics/wellbeing";
import { adherence } from "./metrics/adherence";
import type { PillarContext, Severity, Tone } from "./types";

const DAY_MS = 24 * 60 * 60 * 1000;

export type ComponentKey = "load" | "recover" | "pain" | "review" | "adherence";

// Relative importance of each signal. A coach who "cares less about pain notes,
// more about adherence" will tune these (T-10).
export const PRIORITY_WEIGHTS: Record<ComponentKey, number> = {
  load: 1,
  recover: 1,
  pain: 1.2,
  review: 0.8,
  adherence: 1
};

export interface PriorityScore {
  clientId: string;
  score: number; // weighted average, 0..10
  severity: Severity | "info";
  dominant: ComponentKey;
  flag: string; // short badge label, e.g. "Load spike"
  headline: string; // bold one-liner
  detail: string; // the supporting "why" sentence
  since: string; // human age string for the card footer ("" when not relevant)
  components: Record<ComponentKey, number>;
}

// ── individual components, each normalised 0..10 ──

function loadComponent(ctx: PillarContext): { v: number; acwr: number | null; enough: boolean } {
  const a = acwr(ctx.workoutLogs, ctx.now);
  if (!a.enoughData || a.acwr == null) return { v: 0, acwr: a.acwr, enough: false };
  const r = a.acwr;
  let v = 0;
  if (r > 1.5) v = Math.min(10, 7 + (r - 1.5) * 6);
  else if (r > 1.3) v = 3 + ((r - 1.3) / 0.2) * 3; // 3..6
  else if (r < 0.5) v = Math.min(10, 6 + (0.5 - r) * 6);
  else if (r < 0.8) v = ((0.8 - r) / 0.3) * 4; // 0..4
  return { v, acwr: r, enough: true };
}

function recoverComponent(ctx: PillarContext): { v: number; score: number; samples: number; enough: boolean } {
  const w = wellbeing(ctx.checkins, ctx.now);
  if (!w.enoughData) return { v: 0, score: 0, samples: 0, enough: false };
  // Only escalate clearly-low recovery. A wellbeing of ~3.5/5 is "fine" and
  // should not surface as a decision; below that it ramps up steadily.
  const v = w.score >= 3.5 ? 0 : Math.min(10, (3.5 - w.score) * 4);
  return { v, score: w.score, samples: w.samples, enough: true };
}

function painComponent(ctx: PillarContext): { v: number; count: number } {
  const cutoff = ctx.now.getTime() - 14 * DAY_MS;
  const recent = ctx.checkins.filter((c) => c.submittedAt.getTime() >= cutoff && c.painFlag);
  const count = recent.length;
  let v = 0;
  if (count >= 2) v = 9;
  else if (count === 1) v = 6;
  return { v, count };
}

function reviewComponent(ctx: PillarContext): { v: number; days: number } {
  const last = ctx.checkins[0]; // checkins are submittedAt desc
  if (!last) return { v: 7, days: 99 }; // never checked in → worth a sweep
  const days = Math.floor((ctx.now.getTime() - last.submittedAt.getTime()) / DAY_MS);
  let v = 0;
  if (days > 14) v = Math.min(8, 5 + (days - 14) * 0.2);
  else if (days > 7) v = 3 + ((days - 7) / 7) * 2; // 3..5
  return { v, days };
}

function adherenceComponent(ctx: PillarContext): {
  v: number;
  pct: number;
  completed: number;
  planned: number;
  enough: boolean;
} {
  const ad = adherence(ctx.workoutLogs, ctx.assignment, ctx.now);
  if (!ad.enoughData) return { v: 0, pct: 0, completed: 0, planned: 0, enough: false };
  let v = 0;
  if (ad.pct < 0.5) v = Math.min(10, 7 + (0.5 - ad.pct) * 6);
  else if (ad.pct < 0.8) v = 3 + ((0.8 - ad.pct) / 0.3) * 3; // 3..6
  return { v, pct: ad.pct, completed: ad.completed, planned: ad.planned, enough: true };
}

// Severity is driven by the WORST single signal (peak component), so one
// genuinely urgent signal flags the client — it isn't diluted by the other
// healthy components. The composite score below is only for queue ordering.
function severityFor(peak: number): Severity | "info" {
  if (peak >= 7) return "risk";
  if (peak >= 4) return "warn";
  if (peak >= 2.5) return "info";
  return "good";
}

function ageString(days: number): string {
  if (days <= 0 || !Number.isFinite(days)) return "";
  if (days === 1) return "1 day";
  if (days < 14) return `${days} days`;
  const wk = Math.round(days / 7);
  return `${wk} weeks`;
}

/** Score one client deterministically from their real data. */
export async function scoreClient(clientId: string): Promise<PriorityScore> {
  const ctx = await loadAnalyticsContext(clientId);

  const load = loadComponent(ctx);
  const recover = recoverComponent(ctx);
  const pain = painComponent(ctx);
  const review = reviewComponent(ctx);
  const adher = adherenceComponent(ctx);

  const components: Record<ComponentKey, number> = {
    load: load.v,
    recover: recover.v,
    pain: pain.v,
    review: review.v,
    adherence: adher.v
  };

  // Dominant = the single worst signal (weighted), which drives severity + copy.
  const dominant = (Object.keys(components) as ComponentKey[]).reduce((best, k) =>
    components[k] * PRIORITY_WEIGHTS[k] > components[best] * PRIORITY_WEIGHTS[best] ? k : best
  );
  const peak = components[dominant];

  // Ordering score (0..10): the worst signal dominates; additional issues nudge
  // a client higher up the queue without ever masking the lead signal.
  const total = (Object.keys(components) as ComponentKey[]).reduce(
    (acc, k) => acc + components[k],
    0
  );
  const score = Math.min(10, peak + 0.1 * (total - peak));

  const severity = severityFor(peak);

  // Template "why" copy keyed by the dominant signal. No LLM.
  let flag = "On track";
  let headline = "On track";
  let detail = "No signal needs attention this week.";
  let since = "";

  switch (dominant) {
    case "load": {
      if (load.acwr != null) {
        const r = load.acwr;
        flag = r > 1.3 ? "Load spike" : "Load drop";
        headline = `${flag} — ACWR ${r.toFixed(2)}`;
        detail =
          r > 1.3
            ? `Acute load is ${r.toFixed(2)}× the preceding 3-week average — above the 1.3 band. Consider easing this week's volume.`
            : `Acute load is ${r.toFixed(2)}× the preceding 3-week average — well below baseline. Check for missed sessions or a planned deload.`;
      }
      break;
    }
    case "recover": {
      flag = "Low recovery";
      headline = `Recovery dipping — ${recover.score.toFixed(1)}/5`;
      detail = `Wellbeing averaged ${recover.score.toFixed(1)}/5 across ${recover.samples} recent check-ins. Worth a conversation before adding intensity.`;
      break;
    }
    case "pain": {
      flag = "Pain flagged";
      headline = pain.count >= 2 ? "Recurring pain flag" : "Pain flagged";
      detail = `Pain reported ${pain.count}× in the last two weeks. Review the note before the next hard session.`;
      break;
    }
    case "review": {
      flag = "Review due";
      headline = review.days >= 99 ? "No check-in yet" : `No check-in for ${review.days} days`;
      detail =
        review.days >= 99
          ? "This client hasn't submitted a check-in. A quick sweep keeps the loop closed."
          : `Last check-in was ${review.days} days ago. A nudge keeps the data fresh.`;
      since = ageString(review.days);
      break;
    }
    case "adherence": {
      flag = "Adherence";
      headline = `${Math.round(adher.pct * 100)}% adherence`;
      detail = `${adher.completed} of ${adher.planned} planned sessions completed in the last 4 weeks. Check in if the slip continues.`;
      break;
    }
  }

  return { clientId, score, severity, dominant, flag, headline, detail, since, components };
}

/** Score every client on a coach's roster (cached context per client). */
export async function scoreAllClients(coachId: string): Promise<PriorityScore[]> {
  const ids = await loadCoachClientIds(coachId);
  return Promise.all(ids.map((id) => scoreClient(id)));
}

/**
 * The Home priority queue: attention-worthy clients, worst first.
 * Pure — operates on already-computed scores. Caps the list so the queue
 * stays a "decide a handful" surface, not a wall.
 */
export function toPriorityQueue(scores: PriorityScore[], limit = 8): PriorityScore[] {
  return scores
    .filter((s) => s.severity === "risk" || s.severity === "warn" || s.components.review >= 6)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

/** Per-client health on a 0..100 scale (for the MetronScore gauge). */
export function clientHealth(score: PriorityScore): number {
  return Math.max(0, Math.min(100, Math.round(100 - score.score * 9)));
}

/** Roster-level MetronScore: mean of per-client health across the whole roster. */
export function rosterHealthScore(scores: PriorityScore[]): number {
  if (scores.length === 0) return 100;
  const mean = scores.reduce((acc, s) => acc + clientHealth(s), 0) / scores.length;
  return Math.round(mean);
}

/** Convenience for per-client surfaces (profile hero gauge). */
export async function clientHealthScore(clientId: string): Promise<number> {
  return clientHealth(await scoreClient(clientId));
}

// Tone helper for any UI that wants a status colour from a severity.
export function severityTone(s: Severity | "info"): Tone {
  if (s === "risk") return "risk";
  if (s === "warn") return "warn";
  if (s === "info") return "info";
  return "good";
}
