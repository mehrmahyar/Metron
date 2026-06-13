// Public analytics API. Dispatches to per-discipline pillar computers + writes
// results back to the Pillar table. Every check-in submit and workout-log
// finish triggers `recomputeAndPersistPillars`.
import "server-only";
import { db } from "@/lib/db";
import { loadAnalyticsContext, loadCoachClientIds, loadThreadContext } from "./loaders";
import type { BriefDraft, PillarContext, PillarTile, Severity, Tone } from "./types";
import { TONE_PRIORITY, toneToSeverity } from "./types";

import * as strength from "./pillars/strength";
import * as running from "./pillars/running";
import * as cycling from "./pillars/cycling";
import * as hyrox from "./pillars/hyrox";
import * as functional from "./pillars/functional";
import * as team from "./pillars/team";
import * as general from "./pillars/general";

export type { PillarTile, BriefDraft, Tone, Severity } from "./types";

function pillarComputer(disciplineId: string): (ctx: PillarContext) => PillarTile[] {
  switch (disciplineId) {
    case "running":
      return running.compute;
    case "cycling":
      return cycling.compute;
    case "hyrox":
      return hyrox.compute;
    case "functional":
      return functional.compute;
    case "team":
      return team.compute;
    case "general":
      return general.compute;
    case "strength":
    default:
      return strength.compute;
  }
}

export async function computePillarsForClient(clientId: string): Promise<PillarTile[]> {
  const ctx = await loadAnalyticsContext(clientId);
  const compute = pillarComputer(ctx.discipline.id);
  return compute(ctx);
}

export async function persistPillars(clientId: string, tiles: PillarTile[]): Promise<void> {
  // Upsert so the @@unique([clientId, key]) constraint dedupes
  await Promise.all(
    tiles.map((t) =>
      db.pillar.upsert({
        where: { clientId_key: { clientId, key: t.key } },
        update: { value: t.value, tone: t.tone, sub: t.sub },
        create: {
          clientId,
          key: t.key,
          value: t.value,
          tone: t.tone,
          sub: t.sub
        }
      })
    )
  );

  // Also refresh Client.primaryFlag based on worst tile tone
  if (tiles.length > 0) {
    const worst = tiles.reduce<PillarTile>(
      (acc, t) => (TONE_PRIORITY[t.tone] > TONE_PRIORITY[acc.tone] ? t : acc),
      tiles[0]
    );
    const primaryFlag =
      worst.tone === "risk"
        ? "risk"
        : worst.tone === "warn"
          ? "warn"
          : worst.tone === "info"
            ? "info"
            : worst.tone === "muted"
              ? "muted"
              : "good";
    await db.client.update({ where: { id: clientId }, data: { primaryFlag } });
  }
}

export async function recomputeAndPersistPillars(clientId: string): Promise<PillarTile[]> {
  try {
    const tiles = await computePillarsForClient(clientId);
    await persistPillars(clientId, tiles);
    return tiles;
  } catch {
    return [];
  }
}

export async function decisionBriefFor(clientId: string): Promise<BriefDraft> {
  const ctx = await loadAnalyticsContext(clientId);
  const compute = pillarComputer(ctx.discipline.id);
  const tiles = compute(ctx);
  if (tiles.length === 0) {
    return {
      text: "No data yet. Invite this client to log a session and submit a check-in.",
      severity: "good",
      sourcePillar: "perf"
    };
  }

  // Pick the worst tile as the focus
  const worst = tiles.reduce<PillarTile>(
    (acc, t) => (TONE_PRIORITY[t.tone] > TONE_PRIORITY[acc.tone] ? t : acc),
    tiles[0]
  );
  const first = ctx.client.name.split(" ")[0] || ctx.client.name;

  let text: string;
  if (worst.tone === "good") {
    text = `${first}'s pillars are all green this week. Stay the course — schedule a top-set attempt or a benchmark workout on the strongest day.`;
  } else if (worst.tone === "muted") {
    text = `${first} hasn't logged enough yet for a confident read on ${worst.label}. Encourage one more session this week so the analytics can settle.`;
  } else if (worst.tone === "warn") {
    text = `${first}'s ${worst.label.toLowerCase()} is in the warn band (${worst.value}, ${worst.sub}). Pull back intensity by ~10% on the next session and reassess after the weekend check-in.`;
  } else {
    text = `${first}'s ${worst.label.toLowerCase()} is in the risk band (${worst.value}, ${worst.sub}). Schedule a deload on the next planned heavy day and confirm with a check-in.`;
  }

  return {
    text,
    severity: toneToSeverity(worst.tone),
    sourcePillar: worst.key
  };
}

export async function rosterInsights(
  coachId: string
): Promise<Array<{ headline: string; clients: string[]; severity: string }>> {
  const clientIds = await loadCoachClientIds(coachId);
  const rosterTiles = await Promise.all(
    clientIds.map(async (id) => {
      try {
        const ctx = await loadAnalyticsContext(id);
        const tiles = pillarComputer(ctx.discipline.id)(ctx);
        return { id, name: ctx.client.name, tiles };
      } catch {
        return { id, name: id, tiles: [] as PillarTile[] };
      }
    })
  );

  const out: Array<{ headline: string; clients: string[]; severity: string }> = [];
  // Cluster: clients with load in risk
  const loadRisk = rosterTiles
    .filter((r) => r.tiles.find((t) => t.key === "load" && t.tone === "risk"))
    .map((r) => r.name);
  if (loadRisk.length > 0) {
    out.push({
      headline: `${loadRisk.length} client${loadRisk.length === 1 ? "" : "s"} flagged on load risk`,
      clients: loadRisk,
      severity: "risk"
    });
  }
  // Cluster: pain in this week's check-ins
  const painCheckins = await db.checkin.findMany({
    where: {
      client: { coachId },
      painFlag: true,
      submittedAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
    },
    include: { client: { select: { name: true } } }
  });
  if (painCheckins.length > 0) {
    out.push({
      headline: `${painCheckins.length} pain note${painCheckins.length === 1 ? "" : "s"} this week`,
      clients: painCheckins.map((c) => c.client.name),
      severity: "warn"
    });
  }
  return out;
}

export async function suggestedRepliesFor(threadId: string): Promise<string[]> {
  const t = await loadThreadContext(threadId);
  if (!t) return [];
  const first = t.clientName.split(" ")[0] || t.clientName;
  const replies: string[] = [];
  if (t.isCheckin) {
    replies.push(`Thanks for the check-in, ${first}. Anything specific I should look at?`);
  }
  if (t.lastMessageFromClient) {
    const txt = t.lastMessageFromClient.toLowerCase();
    if (txt.includes("pain") || txt.includes("hurt") || txt.includes("sore")) {
      replies.push(`Got it — let's pull back the load on the next session and reassess. Where is it today?`);
    }
    if (txt.includes("pr") || txt.includes("hit ") || txt.includes("new")) {
      replies.push(`Congrats ${first}! Let's lock that in and keep the next session conservative.`);
    }
  }
  replies.push("Looking — back to you shortly.");
  return replies.slice(0, 3);
}
