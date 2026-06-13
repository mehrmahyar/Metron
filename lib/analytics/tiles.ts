// Pillar TILE summaries — computed from real logged data, NOT seeded Pillar rows.
//
// Reuses the exact same per-pillar derivers that power the drilldown pages
// (lib/analytics/pillar-configs.ts → derive(ctx)). A tile is just the headline
// summary of its drilldown, so the two can never disagree.
//
// Deterministic, pure-after-load: no LLM, no third-party API. The underlying
// context (loadAnalyticsContext) is cached per client.

import "server-only";

import { loadAnalyticsContext } from "./loaders";
import { getPillarConfig } from "./pillar-configs";
import { parsePillarsSpec, type PillarTile } from "./types";

// A short evidence caption for the tile's second line, derived from the pillar
// unit. Falls back to empty string when there's no meaningful unit.
function captionFor(unit: string | undefined): string {
  if (!unit) return "";
  return unit;
}

/**
 * Compute the six pillar tiles for a client, in the order defined by their
 * discipline's pillar spec. Each tile's value/tone come straight from the
 * pillar deriver's computed headline. Pillars without enough data return a
 * muted "Not enough data" tile rather than a stale seeded value.
 */
export async function loadPillarTiles(clientId: string): Promise<PillarTile[]> {
  const ctx = await loadAnalyticsContext(clientId);
  const keys = parsePillarsSpec(ctx.discipline.pillarsSpec).map((p) => p.key);

  return keys.map((key) => {
    const config = getPillarConfig(key);
    if (!config) {
      return { key, label: key, value: "—", sub: "Not enough data", tone: "muted" };
    }
    const payload = config.derive(ctx);
    const noData = payload.headlineTone === "muted" || payload.headlineValue === "—";
    return {
      key,
      label: payload.pillarLabel,
      value: noData ? "—" : payload.headlineValue,
      sub: noData ? "Not enough data" : captionFor(payload.unit),
      tone: payload.headlineTone
    };
  });
}

/** Same as loadPillarTiles but keyed by pillar key for direct lookups. */
export async function loadPillarTileMap(
  clientId: string
): Promise<Record<string, PillarTile>> {
  const tiles = await loadPillarTiles(clientId);
  return Object.fromEntries(tiles.map((t) => [t.key, t]));
}
