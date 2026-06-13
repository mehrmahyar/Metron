# Agent Brief — T-01: Compute pillar tiles from real data (retire seeded values)

> **Hand-off ready.** Self-contained. Assumes a coding agent with repo access and no prior context.
> **Effort:** L (1–2 days). **Phase:** 0 (the unlock). **Depends on:** nothing. **Blocks:** T-02, T-04.
> **Hard constraints:** NO LLM/AI calls. NO third-party APIs. NO nutrition/sleep features. Pure deterministic compute only.

## Context you need

Metron is a Next.js 16 + Prisma + SQLite coaching app. Each client belongs to a **discipline** (strength, running, cycling, hyrox, functional, team, general) and always shows **six "pillar" tiles** (e.g. Performance, Load, Body…), whose labels adapt per discipline.

**The problem:** The pillar **drilldown pages** (`app/coach/clients/[id]/analytics/[pillarKey]`) already compute their values **live from real logged data** — there is a complete metrics library at `lib/analytics/metrics/*` and per-pillar derivers in `lib/analytics/pillar-configs.ts` (`deriveLoad`, `derivePerf`, etc.) that read `WorkoutLog` + `Checkin` rows via `lib/analytics/loaders.ts:loadAnalyticsContext`.

But the **pillar TILES** on the client profile do **not** use that engine. They read pre-seeded `Pillar` rows from the database via `client.pillarsByKey[spec.key]` (see `app/coach/clients/[id]/page.tsx` lines ~92–98). Those values are static demo strings written by `prisma/seed.ts`. So the tile can say "Load 1.52 / risk" while the drilldown computes something different from the same client's actual logs. **They must agree, and both must be real.**

## Objective

Make the six pillar tiles (and the `OrbitalPillars` hero on the profile) derive their `value`, `sub`, and `tone` from the **same computed derivers the drilldowns already use** — so the tile is just the headline summary of the drilldown. Remove the display dependency on seeded `Pillar` rows.

## Files (verified to exist)

- `lib/analytics/pillar-configs.ts` — has `getPillarConfig(key)` returning a config with `.derive(ctx) → PillarDrilldownPayload` (which already contains `headlineValue`, `headlineTone`, `statTiles`, `question`, `pillarLabel`). **Reuse this — do not rewrite the math.**
- `lib/analytics/loaders.ts` — `loadAnalyticsContext(clientId)` returns the `PillarContext` (last 90d logs + check-ins + assignment). Already cached.
- `lib/analytics/types.ts` — `PillarTile`, `Tone`, `parsePillarsSpec`.
- `lib/data.ts` — `getClientWithDiscipline(id)` (line ~148) is what the profile page calls.
- `app/coach/clients/[id]/page.tsx` — renders `PillarTile` grid (~line 156) and `OrbitalPillars` (~line 148) from `client.pillarsByKey`.
- `components/signature.tsx` — `OrbitalPillars`; `components/ui` (or similar) — `PillarTile`.

## What to build

1. **New module `lib/analytics/tiles.ts`** exporting:
   ```ts
   export async function loadPillarTiles(clientId: string): Promise<PillarTile[]>
   ```
   - Load `ctx = await loadAnalyticsContext(clientId)`.
   - Parse the discipline's six pillar keys via `parsePillarsSpec(ctx.discipline.pillarsSpec)`.
   - For each key: `const payload = getPillarConfig(key)?.derive(ctx)`. Map to a `PillarTile`:
     `{ key, label: payload.pillarLabel, value: payload.headlineValue, sub: <short source caption from payload.statTiles[0].sub or a derived caption>, tone: payload.headlineTone }`.
   - **Data-quality rules** (already specced in `docs/v1/08_SIX_PILLARS_ANALYTICS.md` §"Data quality safeguards"): if the deriver reports insufficient data (e.g. ACWR `enoughData === false`, or fewer than the metric's `minDataPoints`), return `tone: "muted"`, `value: "—"`, `sub: "Not enough data"`. For PARTIAL confidence, prefix the value with `~`.
   - If a key has no config (shouldn't happen for the 6 supported), fall back to muted.

2. **Wire it into the profile.** In `lib/data.ts:getClientWithDiscipline` (or directly in the profile page as a parallel `await`), call `loadPillarTiles(client.id)` and pass the result to the page instead of `client.pillarsByKey`. Update `app/coach/clients/[id]/page.tsx` so both the `PillarTile` grid and `OrbitalPillars` consume the computed tiles.

3. **Deprecate the seeded display path.** Leave the `Pillar` Prisma model in place (don't migrate the DB), but stop reading it for tile display. Add a one-line code comment noting it's no longer the source of truth for tiles.

## Reuse, don't rebuild
The metrics already exist in `lib/analytics/metrics/` and the derivers in `pillar-configs.ts`. This task is **plumbing the existing computed headline into the tile**, plus the empty/partial states. If you find yourself writing an ACWR or e1RM formula, stop — it already exists.

## Acceptance criteria
- [ ] For a client with ≥14 days of logged workouts, all 6 tiles show **computed** values matching that pillar's drilldown headline (open `/coach/clients/[id]` and the matching `/analytics/[pillarKey]` — the headline number and tone agree).
- [ ] A client with sparse/no logs shows muted "Not enough data" tiles, not stale seeded numbers.
- [ ] `OrbitalPillars` tones on the hero reflect the computed tones.
- [ ] No tile value in the display path is read from the seeded `Pillar` table.
- [ ] `npm run build` is green; no new runtime deps added.
- [ ] No network calls, no LLM, no third-party API introduced.

## Out of scope
Priority queue (that's T-02), copy/labels rename (T-03), new disciplines, any wearable/nutrition/sleep ingest, nightly recompute jobs (compute on read for now — `loadAnalyticsContext` is already cached).

## Test plan
- Run `npm run db:push && npm run db:seed && npm run dev`.
- Open `/coach/clients/sarah-jones` (strength) — confirm Load tile equals `/coach/clients/sarah-jones/analytics/load` headline.
- Repeat for `marcus-lee` (running, pace/recovery/adherence) and `dean-okafor` (general).
- Temporarily seed a client with <14 days logs (or empty) and confirm muted states.
