import "server-only";
import { loadAnalyticsContext } from "./loaders";
import { getPillarConfig } from "./pillar-configs";
import { parsePillarsSpec, type PillarDrilldownPayload } from "./types";

/**
 * Load the full drilldown payload for one client × one pillar.
 * Returns null if the pillar key is not part of the client's discipline,
 * or if no config exists for that key. The route handler should 404 in
 * that case.
 */
export async function loadPillarDrilldown(
  clientId: string,
  pillarKey: string
): Promise<PillarDrilldownPayload | null> {
  const ctx = await loadAnalyticsContext(clientId);

  // Validate the pillarKey is one of the client's discipline's six pillars.
  const disciplineKeys = parsePillarsSpec(ctx.discipline.pillarsSpec).map(
    (p) => p.key
  );
  if (!disciplineKeys.includes(pillarKey)) return null;

  const config = getPillarConfig(pillarKey);
  if (!config) return null;

  return config.derive(ctx);
}
