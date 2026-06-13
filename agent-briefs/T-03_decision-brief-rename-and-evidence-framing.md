# Agent Brief — T-03: "Decision Brief" rename + evidence framing + contested-metric disclosure

> **Hand-off ready.** Self-contained.
> **Effort:** S (½–1 day). **Phase:** 0. **Depends on:** none (can run parallel to T-01/T-02). **Mostly copy + a small UI affordance.**
> **Hard constraints:** NO LLM. This task makes the product **honest** about being deterministic, which is a trust differentiator (see strategy doc, Bets 3 & 8).

## Context you need

Metron currently shows a "decision brief" on the client profile and "insights" in pillar drilldowns. `lib/analytics/insights.ts` states in its own header comment: *"Template-based coach/athlete insight copy. No LLM."* — i.e. it is **not** generative AI. But some UI copy and `docs/v1/13_AI_LAYER.md` frame these as "AI". This is (a) inaccurate and (b) strategically wrong: competitors (Trainerize, Everfit) ship real LLM workout builders, so a generic "AI" claim invites an unfavourable, false comparison. Metron's edge is the *opposite*: transparent, auditable, deterministic evidence — no black box.

Separately, the **Load pillar leans on ACWR**, which recent sport-science literature finds is a contested injury predictor (2025 systematic review/meta-analysis — see strategy doc References). `docs/v1/08` already flags this internally; the product UI should reflect it.

## Objective

1. Remove user-facing claims that imply a generative AI model; rename to evidence-framed language.
2. Add a lightweight "how to read this" disclosure on contested metrics (start with ACWR / Load) showing **formula · source · caveat**.
3. Update the docs status so internal teams aren't misled.

## Files (verified to exist)

- `lib/analytics/insights.ts` — template copy generator (coach/athlete). Audit its strings.
- `components/pillar-drilldown.tsx` — renders the Insights tab + decision brief; add the disclosure affordance here.
- `app/coach/clients/[id]/page.tsx` — the profile "decision brief" card + label strings.
- `docs/v1/13_AI_LAYER.md` — change status/wording to reflect the deterministic-first reality (LLM is an optional future flag, off by default).
- (grep the repo for the literal strings `"AI "`, `AI decision`, `AI insight`, `AI-` in `app/` and `components/` to find all surfaces.)

## What to build

1. **Rename copy** (no logic change):
   - "AI decision brief" / "AI insight" → **"Decision Brief"** / **"Evidence summary"** (or "Coach Brief").
   - Anywhere a sparkle/AI icon implies generation, keep the icon but change the label, or swap to an evidence/insight icon already in `lib/icons.tsx`.
   - Do **not** claim "powered by AI" anywhere user-facing.

2. **Contested-metric disclosure.** Add a small info affordance (an `ⓘ` that opens a popover/tooltip — reuse existing UI primitives, no new lib) on the Load pillar drilldown and tile. Content for ACWR:
   - **Formula:** `ACWR = avg daily load (7d) ÷ avg daily load (28d)`.
   - **Source:** "From N logged sessions, last 28 days."
   - **Caveat:** "ACWR is a ramp-rate sanity check, not an injury predictor — recent research questions its predictive validity. Use it as one signal among several." (Keep it to ~2 lines.)
   - Drive the text from a small map keyed by metric so it's reusable for future contested metrics (PEI, monotony).

3. **Docs:** update `docs/v1/13_AI_LAYER.md` header status to: *"Deterministic evidence engine shipped; LLM phrasing is an optional, flagged, off-by-default future enhancement."* Keep the rest as forward-looking.

## Acceptance criteria
- [ ] No user-facing surface claims or implies a generative/LLM "AI" (grep confirms).
- [ ] The decision brief reads as an evidence summary with a clear, calm tone.
- [ ] The Load pillar (tile + drilldown) shows an `ⓘ` disclosure with formula · source · caveat for ACWR.
- [ ] The disclosure mechanism is generic (keyed by metric) so PEI/monotony can be added later with copy only.
- [ ] `docs/v1/13_AI_LAYER.md` status updated.
- [ ] `npm run build` green; no new deps.

## Out of scope
Building an actual LLM layer (explicitly deferred), changing the underlying metric computation, the client-score reframe (that's T-05), adding disclosures to every metric (ACWR first; others later).

## Test plan
- Grep for residual "AI" copy across `app/` and `components/`.
- Open a strength client's Load drilldown and the profile card; confirm the `ⓘ` disclosure renders and reads correctly on mobile width (<768px).
- Confirm the brief copy still renders for all 7 disciplines (insights.ts covers each).
