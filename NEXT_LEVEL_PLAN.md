# Metron — Next-Level Plan (v2.1)

> **Status:** Proposed planning document. (One exception now executed: the §2.1 security sweep shipped on 2026-06-13 — helpers, 39-route sweep, 75-check probe green.)
> **Date:** 2026-06-13 (v2.1; supersedes v1 of 2026-06-11)
> **Provenance:** v1 was synthesized from six parallel domain analyses (coach-advocate, product-manager, product-designer, growth-strategist, sports-scientist, robustness audit). v2 is a quality pass over v1 by five fresh reviewers: a code-level fact-check of every claim, an architecture/dependency review, an indie-coach justify-or-cut review, a measurability/scope review, and a risk/failure-mode review. **Every code claim in this document has been verified against the repository on 2026-06-12** (file:line evidence in the reviewer transcripts); claims that were wrong in v1 are corrected here and listed in the changelog (§14). A fresh-context verification pass (v2.1, same date) then audited the document against the success criteria; its seven material findings — including one error in v2's own fact-check — are folded in and logged at the end of §14.
> **Relationship to existing plans:** Builds on — does not replace — `METRON_STRATEGY_Competitive-Moat-and-Build-Roadmap.md` (the bets stand), `UX_AUDIT.md`, `PILLAR_DRILLDOWN_PLAN.md`, `RESPONSIVE_PLAN.md`.
> **Constraints honored throughout:** deterministic-first (no LLM), no wearables/API sync, no nutrition/objective sleep, no new UI/chart/state libraries. Every constraint-touching item sits in the decision register (§12) with a recommendation and a decide-by gate — nothing is silently assumed.

---

## 0 · Executive summary

**The brain is ahead of every incumbent. The hands are missing. And four defects must be fixed before any real coach touches the product.**

The deterministic analytics engine (computed pillars, priority queue, evidence framing — ~4,200 lines under `lib/analytics/`) is genuinely better than anything TrueCoach, Trainerize, or Everfit ship, at $0 marginal cost. But the program builder is a 918-line static mockup (`app/coach/programs/[id]/page.tsx` renders hardcoded demo data; the buttons are dead), the client logger is hardcoded to one exercise, there is no billing, no nudges, no migration path. The coach persona's verdict stands: *"Incredible — call me when I can program a week and take a payment."*

What changed in v2, in one paragraph: the fact-check **raised the severity** of the security finding (parts of the API are unauthenticated, not merely missing ownership checks) and **found two new defects** (the client home computes a readiness composite that diverges from the engine's — five sliders with inverted soreness vs the engine's four without; and reduced-motion is ignored by the score animations). The feasibility review showed the v1 sequence totals **17–23 person-weeks against a 13-week window** — so v2 cuts seven presentation-layer items, stages the program builder, and pre-names what slips first. The coach review exposed the plan's biggest blind spot — **no kg/lb support anywhere**, which would silently corrupt the founding cohort's data — and upgraded the builder spec from "matches TrueCoach" to "beats TrueCoach." The measurability review added the missing **instrumentation layer** (the north-star metric previously had no write path until week 10) and the minimum **operations pack** required before taking money. The risk review produced a 20-entry register (§11) whose top three derailers now have build-task mitigations inside the phases they protect.

The four pre-flight defects (full detail §2):

1. **Unauthenticated API access.** `middleware.ts` exempts `/api/*` by design; `GET /api/clients/[id]` has no session check at all, and the optional-auth pattern (`if (session) { …checks }`) in `POST /api/workout-logs` and `/api/checkins` accepts unauthenticated writes with a body-supplied `clientId`. (`app/api/programs/[id]` has a correct `ownedProgram` check — that's the pattern to generalize.)
2. **Client-facing red "LOW" grade + a composite divergence.** `grade()` in `components/signature.tsx:10–14` returns risk-red "LOW" below 55 and `app/c/page.tsx:93` renders "Red — prioritise recovery today"; separately, the client home computes readiness from its own 5-slider composite (including inverted soreness) while the engine's wellbeing metric uses 4 sliders without soreness — two different numbers for the same concept, whichever definition wins.
3. **Code-vs-canon formula drift** (monotony thresholds, e1RM RPE-≤9 rule, 4-vs-5-slider wellbeing) plus a fabricated number ("Lean mass est." from a hardcoded 18% body-fat, `pillar-configs.ts:678`) and a synthesized ACWR of 1.5 when data is insufficient. For an "evidence-led" product, the formula you publish must be the formula you run.
4. **Stale canon:** `docs/v1/18` still sequences LLM brief-wiring as N2 and `docs/v1/15` still gates Pro on "AI" — both contradict Bet 3 and shipped T-03.

**The 90-day shape (rebalanced in v2):** Weeks 1–2 integrity (timeboxed hard). Weeks 2–6 the hands — schema batch B, program builder core, units, migration, offline logging. Weeks 6–10 money + ritual — Stripe, ops pack, instrumentation, Monday digest, reports. Weeks 10–13 moat depth — sRPE backbone, adherence quality, five flagship drilldowns. Full sequence with acceptance criteria in §10; the math now fits with the pre-named slip items honored (§10.5).

---

## 1 · The bar — what "best in category" means, measurably

These ten bars define winning. Each is set against what TrueCoach/Hevy actually deliver today, and each is an acceptance criterion for the items that serve it.

| # | Workflow bar | Beats | Served by |
|---|---|---|---|
| 1 | Monday triage, 25-client roster: every queue item actioned or snoozed in **< 20 min** | TrueCoach feed-scroll: 60–180 min | C2, C4, D4 |
| 2 | Queue item tap → reply sent: **< 60 s** | TrueCoach: 2–3 min across 3 screens | C4 |
| 3 | Duplicate last week + adjust for one client: **< 3 min** | TrueCoach copy-week + edits: 5–10 min | B1, B1b |
| 4 | Build a 4-week, 4-day program: **< 25 min from blank; < 10 min from template/paste** | TrueCoach from blank: 30–45 min | B1, B1b, B4 |
| 5 | Log a set, nothing changed: **< 5 s** (tap ghost value); edited: **< 15 s** | Hevy confirm-tap ≈ 2 s | B5 |
| 6 | Invite sent → client's first logged set: **< 10 min**, today's session ≤ 3 taps from first open | TrueCoach incl. app-store install: 15–20 min | B2, B5, §6.1 |
| 7 | CSV import, 25 clients: roster live **< 15 min** including fixing 2 bad rows | Re-keying: a lost Saturday | B3 |
| 8 | One client's monthly PDF: **< 60 s** from profile, zero configuration | Incumbents: screenshots + 2h of Friday writing | C3 |
| 9 | Mark a session skipped/rescheduled: **≤ 2 taps, < 10 s** | No incumbent treats this as a workflow | B5 |
| 10 | Offline logging: **0 lost sets**; "Saved offline" visible < 1 s; sync < 5 s after reconnect | Native apps' table stakes — on the web | B5 |

Standing guardrail: cold load of `/coach` with the queue rendered **< 2 s** on a mid-range phone. A coach opens this 30 times a day.

---

## 2 · Phase A — integrity (weeks 1–2, hard timebox)

Every item is a defect in something already shipped, found by exactly the user the product most needs to impress. Phase A is timeboxed at two weeks; the **only permitted spillover into Phase B is disclosure-writing** (A3's long tail).

### 2.1 Security (A2) — verified, worse than v1 stated
The fix is **centralization, not 39 hand edits**: one `requireSession()` + `requireOwnership()` helper pair in `lib/auth.ts`/`lib/role-gate.ts` (generalizing the existing `ownedProgram` pattern from `app/api/programs/[id]/route.ts`), plus one `withApiHandler` wrapper providing try-catch, the standard error shape `{ error, code? }`, and structured JSON logging.

| # | Fix | Notes |
|---|---|---|
| 1 | **Missing session ⇒ 401 on every non-public route.** Sweep all ~39 routes; kill the optional-auth fall-through in `workout-logs` and `checkins` POST. | `middleware.ts` exempts `/api/*` (Prisma can't run on Edge) — auth must live in-route; that's by design, document it. |
| 2 | **Ownership ⇒ 403.** `GET /api/clients/[id]` and every resource route verifies `session.coachId` (or client-role equivalent) against the resource owner. | Proof artifact: a scripted cross-tenant probe (coach B requests coach A's resources across all routes) returning 401/403/404 in 100% of cases. Keep the probe — it becomes a permanent regression check. |
| 3 | Rate limiting on `auth/*`: 5 failures/IP/15 min via a **DB counter table** (serverless-safe, SQLite↔Postgres portable; in-memory breaks on multi-instance). | Schema addition → batch A approval (§12.1). |
| 4 | `PATCH`/`DELETE /api/workout-logs/[id]` (owner-checked). Today a typo'd 400 kg squat is **permanent** and poisons e1RM, autofill, and PR history forever. | Required before any receipt/PR feature (R13, R24). |
| 5 | Seed safety (verify `SEED_DEMO` gate can't be bypassed in any script path); prod migration story: `prisma migrate` baseline now, `db push` stays dev-only. | No `prisma/migrations/` dir exists today. |
| 6 | Env validation at startup (`lib/env.ts`, hand-rolled); `GET /api/health` with a real DB round-trip. | |
| 7 | `error.tsx` per route group (`app/coach`, `app/c`, onboarding) — today only `not-found.tsx` exists anywhere. | `loading.tsx` files ride with C6. |

**Done when:** the cross-tenant probe passes 100%; the 6th failed sign-in inside 15 min returns 429; a thrown route error returns `{ error }` JSON with no stack trace; a workout-log can be corrected by its owner and by the coach.

### 2.2 Brand & client safety (A1)
| # | Fix | Where |
|---|---|---|
| 1 | `clientGrade()` — client surfaces never render risk-red or "LOW". Vocabulary: `Recharging · Rebuilding · Steady · Primed` (tones `info/info/good/good`); `mode="client"` on `MetronScore`/`MiniScore`. | `components/signature.tsx`, `app/c/page.tsx`, `app/c/progress/*` |
| 2 | **Fix the composite divergence**: `app/c/page.tsx:46–48` computes its own 5-slider readiness (with inverted soreness) while the engine's wellbeing uses 4 sliders without soreness. One shared exported function (see 2.3.3), consumed by both — the client must never see a different number than the coach's engine produces. | `app/c/page.tsx` |
| 3 | Client home leads with **today's session** (the coach's plan); readiness becomes a soft secondary note ("You reported 3/5 energy — mention it to Alex if today feels heavy"), never a traffic light contradicting the program. | `app/c/page.tsx` |
| 4 | Replace hardcoded `"Live · synced just now"` (`app/coach/page.tsx:193`) with the context's real `computedAt`/`now` — trivial, since `PillarContext` already carries `now`. Also dedupe the flagged-count sentence rendered twice (lines ~140 and ~195). | `app/coach/page.tsx` |
| 5 | Gate `MetronScore`/`MiniScore`/`ScoreBar`/`HalfGauge` stroke/width transitions on `prefers-reduced-motion` (only `useCountUp` checks today — confirmed at lines 160/227/419/469). | `components/signature.tsx` |

**Done when:** a test driving `clientGrade()` across 0–100 never returns a risk tone or "LOW"; `/c` for a low-readiness seeded client with a scheduled session leads with the session; the readiness number is produced by the engine's shared wellbeing function and matches a hand-computed fixture.

### 2.3 Analytics engine integrity (A3)
| # | Fix | Where |
|---|---|---|
| 1 | Monotony thresholds: code warns ≥1.5 / risks ≥2.0; canon says >2.0 / >2.5. Align (Foster ≈ 2.0); one source of truth for all thresholds. *Note: the drift is conservative (over-flagging) — the failure mode is alarm fatigue, not missed risk.* | `lib/analytics/metrics/monotony.ts`, `docs/v1/08` |
| 2 | e1RM set selection: implement the canon "heaviest set with RPE ≤ 9" rule (`bestE1rmByExercise` ignores RPE today), with unconditional fallback. | `lib/analytics/metrics/e1rm.ts` |
| 3 | Wellbeing composite: code averages 4 sliders, canon says 5. Decide (4-item is defensible — soreness is load-confounded), make code + doc agree, and **export one shared function** consumed by both the engine and `/c` (kills the 2.2.2 bug class permanently). | `lib/analytics/metrics/wellbeing.ts` |
| 4 | Easy/hard run split: replace the absolute 5:00/km cutoff (`pillar-configs.ts:741` — wrong for most recreational runners) with an RPE-based split (sessionRPE ≤4 vs ≥7) until VDOT exists. | `lib/analytics/pillar-configs.ts` |
| 5 | Kill fabricated body-comp: derived body values render only when a measured BF% exists; otherwise `"—"` + "Add a measurement to unlock." House rule: **no derived number without a logged measurement in its lineage.** | `pillar-configs.ts` `deriveBody` |
| 6 | ACWR: remove "sweet-spot" (`acwr.ts:67`); never render a numeric ACWR when `enoughData` is false (today it synthesizes 1.5); switch to the uncoupled chronic window (exclude the acute 7d from the 28d denominator; Lolli 2017, Windt & Gabbett 2019) with the change dated in the disclosure. | `lib/analytics/metrics/acwr.ts` |
| 7 | PEI (an invented metric, confirmed formula `e1RM slope ÷ (avgWeeklyLoad/1000)`): decompose the headline into its two honest components (e1RM trend + volume trend side-by-side); keep PEI as a secondary view badged **"Metron exploratory metric — not externally validated"** with the formula printed. | `lib/analytics/metrics/pei.ts` |
| 8 | **Week semantics**: the engine mixes UTC-Monday calendar weeks (`weekStart()`, `pillar-configs.ts:40`) with rolling 7-day windows (adherence, check-in recency). A Sunday-9pm US workout lands in next week's UTC bucket. Build one shared `weekBounds(coachTz)` helper; rule: calendar weeks (coach tz, Monday anchor) for display metrics, rolling windows for ratio metrics (ACWR). | `lib/analytics/*`, small canon note |
| 9 | Disclosures: `disclosures.ts` has **1 entry for ~19 metric keys**. Phase A writes the 6 headline ones (load/ACWR, e1RM, monotony, wellbeing, PEI, adherence); the long tail is the only permitted Phase A→B spillover. Each entry: formula verbatim, primary source + year, honest caveat, confidence tier (well-established / mixed / contested / exploratory). | `lib/analytics/disclosures.ts` |

**Done when:** the 7 formula fixes are character-identical between code and `docs/v1/08`; `deriveBody` returns "—" on seed data; ACWR renders no number when `enoughData=false`; a script enumerating every rendered metric key fails on a missing disclosure.

### 2.4 Golden-file eval harness (A4)
The engine is the product; protect it before iterating on it. **Runner: `tsx --test`** (tsx is already a devDependency; `node:test` is built into Node ≥23 — zero new deps). The derivers are pure functions over `PillarContext` with injected `now` — tests are JSON fixture → `derive(ctx)` → assert headline value, tone, `enoughData`. One extraction needed: a pure-function core for `priority.ts` scoring (it currently imports `server-only`).

**Anti-circularity rule (R23): fixture expectations are hand-computed from `docs/v1/08`'s worked examples — never generated from engine output.** Cover every deriver × {sufficient, insufficient, boundary} fixtures. Wire as a CI/pre-merge gate.

**Done when:** reverting one §2.3 threshold makes the suite fail; the suite runs in CI on every engine change.

### 2.5 Token hygiene (A5)
Sweep literal colors outside `globals.css` (confirmed in `app/c/page.tsx`: `color:"white"` line 100, stale `rgba(42,111,107,0.1)` line 147, `Avatar color="#5B5BB3"` line 170). **Documented exception:** email templates (C2) cannot use CSS variables — hardcoded hex in one template file is whitelisted there and only there.

**Done when:** a repo-wide grep for hex/rgba/named colors outside `globals.css`, `lib/icons.tsx`, and the whitelisted email template returns zero hits.

### 2.6 Founder decision session #1 (A6 — end of week 1)
One sitting, decisions that gate Phase B (full register §12): schema batch A+B approval, email provider, units policy, sample-athlete mode. Each has a recommendation; on silence past the decide-by date, the recommendation auto-adopts (R29).

---

## 3 · Phase B — the hands (weeks 2–6)

What unblocks switching. Ordered by dependency, not importance — B0 gates everything.

### 3.0 Schema batch B (B0) — one approval session, then build
Rule 6 makes every schema change a founder gate; v1 wrongly parked all schema in Phase D while B and C silently depended on it. The B batch (with `docs/v1/06` updates in the same change set):

1. **Program prescription model** — the current `ProgramExercise` (`sets Int / reps Int / loadKg Float`) cannot express B1's own scope: block type (straight/superset/EMOM/AMRAP), rep ranges, and prescription mode (`loadKg` | `loadPct`-of-e1RM | RPE) — the mockup's `"78%"` strings vs the schema's `Float` is exactly this gap.
2. **`Coach.unitPreference` + `Client.unitPreference`** (client defaults from coach) — see 3.1.
3. **`WorkoutLog.clientKey` (unique)** — client-generated idempotency key; offline retries upsert instead of duplicating (R15).
4. **`importBatchId` on imported rows** — one-click 24h batch undo for migrations (R11).
5. **Exercise alias/taxonomy seed table** — canonical exercise + aliases (+ movement pattern/modality columns used later by D2/D3). Pulled forward from D because free-text `exerciseName.toLowerCase()` keying (`e1rm.ts:31`) fragments e1RM history the moment TrueCoach exports arrive with different names (R12).
6. **`SessionStatus`** — `(assignmentId, weekIndex, dayIndex) → completed | skipped | rescheduled(date) | coach-logged`, plus **`Client.status`**: `active | paused(until?) | archived`. No scheduled-session entity exists today; without these, adherence and the queue are dirty from week one (coach review: pause/in-person/archive are state fields, not features).
7. **Auth tokens** — password-reset + email-verification token models (B2).
8. Rate-limit counter table (if not landed in batch A).
9. **FK indexes** (`@@index` on `Client.coachId`, `Session.userId`, `Message.threadId`, `WorkoutLog.clientId`, `Checkin.clientId`, …) — zero exist today.
10. **`Client.checkinCadence`** (day-of-week, default Sunday) — powers the §6.1 smart default, C2's check-in-due nudges, and the §13 completion metric; none of those is buildable or measurable without it (no cadence field exists anywhere in the schema today).

**Done when:** batch-B migrations apply cleanly to a copy of dev data with all existing rows null-safe, and `docs/v1/06` is updated in the same change set.

### 3.1 Units — the blind spot that corrupts data (B0/B1/B3/B5)
The schema is kg-canonical (`loadKg`) with **no unit preference anywhere**; the GTM explicitly hunts TrueCoach coaches — half of whom are lb-native. Without this: a US client types 185 (meaning lb) into a kg field → garbage e1RM → false PR → wrong priority flag; plate math is impossible; %-e1RM autofill rounds to non-loadable numbers; US CSV imports corrupt rosters on day one — **and corrupted rows are unrecoverable because you can't tell which were wrong.**

**Policy (recommended, §12.4): store kg canonically (schema unchanged in spirit), convert only at the display/entry edge** via one shared format/parse utility; `unitPreference` on Coach (onboarding asks once) and Client (defaults from coach); sweep six surfaces: logger, builder loads + rounding (2.5 kg / 5 lb), e1RM displays + PR copy, tiles/drilldowns, reports, CSV import (required units column). **Must land before B1/B5 write founding-cohort data** — retrofitting after real logs exist means re-touching every surface and re-cutting golden fixtures. The alternative (UK/EU/AU-only beachhead, US waits) is a legitimate §12 decision — but it must be decided, not omitted.

### 3.2 Program builder (B1 core + B1b win-set) — the #1 blocker, staged honestly
*Moment: Sunday 8pm, programming the week for 25 clients.* Reality check: this is **greenfield, not "finish a builder"** — the existing page is a static mockup with dead buttons and a fake "Saved" dot. v1's single "L" was the plan's biggest mis-size; honest cost is L+M (2–3 weeks), so it ships in two stages. Architecture note for the brief: the repo's `fetch + router.refresh()` mutation convention would make authoring feel terrible — B1 uses **local-first client state with debounced autosave**, a deliberate, documented divergence from convention §6.6 (raw React state, no library).

**B1 core (the loop closes — L):**
- Weeks/days/exercises; sets × reps × load with prescription modes (kg/lb display, %-e1RM, RPE); **duplicate week → edit deltas**; up/down reorder (mobile-honest; drag can come later); **autosave** (no fake "Saved" dot — the same sin as "synced just now").
- **Exercise autocomplete against the library + inline custom-exercise creation** (with a demo-link URL field per exercise, §12.3) — free-text names break exercise identity, which breaks e1RM, which breaks autofill.
- **Per-exercise coach notes that provably render in `/c/workout` at the point of performance.**
- **Assign end-to-end with day mapping**: Day 1–4 onto the client's actual weekdays, rest-day handling, "this client trains 3×, drop Day 4" without editing the program.
- **`/c/workout` rebuilt to render the assigned day** (it is hardcoded to "Walking lunge" today) — B1's acceptance includes the consumption side.
- **Edit-after-assign semantics, defined now** (the silent killer no incumbent handles well): assigned programs fork per client; editing a template offers "apply to upcoming weeks for: [client checklist]"; logged sessions are never retro-edited.

**B1b win-set (what makes it *beat* TrueCoach — M, fast-follow inside Phase B/C):**
- **Text-first quick entry**: type/paste `Back Squat 4x6 @ 78% rest 3min` and it parses — TrueCoach's one genuinely fast builder feature; without a parse-a-line path, a tap-only builder is *slower* and power users stay put.
- **Last-performance ghost + one-tap carry-forward** ("what they did last week +2.5" is most prescriptions; alt-tabbing to the log is the TrueCoach workflow we're killing).
- **%-e1RM autofill with provenance + plausibility gate (R14)**: every autofilled load shows its source set ("from 140 kg × 5 @RPE 8 · May 30"); any e1RM whose source set jumped >~15% over prior best is excluded until the coach confirms. The evidence-led house style applied to prescriptions — this is a *safety* feature.
- **Bulk load delta** ("+2.5% on all main lifts this week") — without it, duplicate-week is still 16 manual edits and bar #3 is unreachable.
- **Superset ergonomics through to the logger**: select two exercises → group → logger renders A1/A2 interleaved with shared rest. If the logger shows them separately, clients do them wrong mid-session.
- Load rounding to loadable increments (needs units).

Explicitly **not** needed to win v1: velocity-based loading, periodization visualizations, marketplace, AI anything.

**Done when (win-set):** bars #3 and #4 are measured and met (duplicate-week + adjust < 3 min; from template/paste < 10 min); a parsed text line round-trips through the builder; every autofilled load shows its source set; an implausible e1RM (>15% source-set jump) is provably excluded until confirmed.

**Done when (core):** one coach authors a 4-week program via duplicate-week-then-edit in one sitting, assigns it, the client sees day 1 in `/c/workout`, logs it, and the log moves the client's Load context; %-e1RM fields render blank (never fabricated) when no e1RM history exists. Bars #3/#4 measured at B1b.

### 3.3 Auth hardening + transactional email (B2)
Password reset, email verification, invite flow e2e — **which requires outbound email, so the email-provider decision is a Phase A/B gate, not Phase C** (v1 missed this). Recommendation (§12.2): **Resend via raw `fetch`** — one bearer-token POST, zero npm deps. Side benefit: weeks of transactional sends (invites, resets) **warm the domain** before the Monday digest ships (R17).

**Done when:** sign-up → verification → invite-accept → reset all complete on the deployed build with real email; expired/reused tokens rejected in each flow.

### 3.4 CSV import + concierge migration (B3) — with the trust protections
*Moment: the Saturday a coach decides to switch.* The import is where the engine meets its first real data — and where it can discredit itself at hello (R11/R12).
- Mapping UI with **required units column**; **exercise-name → canonical-exercise mapping** (alias table); per-row errors; idempotent on `(coachId, email)`.
- **Dry-run preview with computed consequences**: "this sets Sarah's squat e1RM to 180 kg — right?" before commit.
- **Batch undo**: rows tagged `importBatchId`, one-click revert for 24h.
- **Queue maturity gate (R27)**: `rankRoster` suppresses risk-tone flags for clients with <2 weeks / <N sessions of data; shows "building baseline — Load live in ~3 sessions" instead. The plan's own retention math ("two wrong flags = a cancelled subscription") makes this part of the import feature, not polish.
- Concierge playbook as a written doc (intake capped ~3/week — R28; CSV self-serve is the default, concierge = import-QA, not data entry). Include a **program re-keying section** — coaches' 20 TrueCoach programs are a bigger migration pain than their 25 clients; B1b's text parser is the tool.

**Done when:** a 25-row CSV with 3 bad rows imports 22 clients with row-numbered errors, re-running creates zero duplicates, the dry-run shows computed e1RM consequences, and a batch revert restores the prior state. Bar #7.

### 3.5 Starter templates (B4) — trimmed
**1–2 per manual-native discipline** (not 3–4 — switchers bring their own programs; templates exist to kill the empty-builder trial death). Authored in B1's final schema (hard dependency), prescriptions kept %/RPE-based (unit-proof). **Review gate (R19): every template passes the sports-scientist review against `docs/v1/08` before seeding**; each is labeled "starting point — edit for your athlete."

**Done when:** each manual-native discipline has 1–2 seeded templates that open in the builder, duplicate cleanly, and assign successfully — verified by assigning one per discipline.

### 3.6 Offline logger + receipt + session states (B5)
- **Offline-tolerant logging without a service worker** (confirmed: localStorage queue + `online`-event retry covers the real failure — connection drops mid-session with the app open; SW/PWA adds only cold-start-offline + installability and stays deferred, §12.15). POSTs upsert on `clientKey` (R15) — retries can never duplicate. Conflict rule, stated: append-only per set; last-write-wins on retry.
- **Post-workout receipt**: Finish → one screen computed from the just-written log ("5 sets more volume than last Tuesday. Top set +2.5 kg"), one tap to dismiss. The dopamine loop that makes clients log — which feeds the entire engine.
- Ghost values on every set; plate math (post-units); rest-timer pulse + `navigator.vibrate(10)` on the last 3 s (detail, not a line item).
- **Swap-exercise, simplified**: a prefilled message to the coach from the exercise row — not an approval state machine. Same outcome, a tenth of the build.
- **Minimal missed-session workflow (moved from Phase D)**: mark skipped / reschedule in ≤2 taps; coach-marks-completed + note for in-person sessions (in-person clients otherwise read as non-adherent ghosts); `paused` clients excluded from queue + adherence denominators. Auto-flag-after-2-misses stays in D.

**Done when:** sets logged in airplane mode survive an app kill, sync with zero loss or duplication on reconnect; receipt numbers match a hand-checked fixture; bars #5/#9/#10.

### 3.7 Production foundation (B6)
Postgres deploy (`scripts/use-postgres.sh` exists) via `prisma migrate deploy`; health check; env validation; **automated backups + one timed, documented restore rehearsal before the first migrated roster** (an evidence-led company that loses a coach's data is finished). Must land before C1 — webhooks need a durable prod DB.

**Done when:** the prod deploy refuses to boot on a missing env var; `/api/health` returns 200 with a real DB round-trip; `prisma migrate deploy` is the documented prod path; the seed provably no-ops against the prod `DATABASE_URL`; one timed restore rehearsal is documented.

---

## 4 · Phase C — money + ritual (weeks 6–10)

### 4.0 Instrumentation (C0) — new in v2; the north star was unmeasurable
v1's north-star metric ("weekly decisions actioned") had no write path until week 10. Fix, one S–M item at the top of Phase C:
1. **`PriorityResolution` table** — `{coachId, clientId, reason/pillar snapshot, action: actioned|snoozed|dismissed, createdAt}`, written wherever queue actions fire. This is the Decision Ledger's *write path* pulled forward: the north star is measurable from week 6, D4 becomes UI-only, and the digest's "decisions actioned this week" count gets its data source. One table, three consumers.
2. **`Event` table** with a whitelist of ~3 server-side event names (`digest_click`, `report_generated`, `import_completed`). **No client-side analytics SDK, no third-party tracker, no email pixels** — provider open/click tracking explicitly disabled; digest CTR measured first-party via `?src=digest`. "Our emails contain no tracking pixels" goes in the Privacy Policy — a Bet 8 marketing line for free.
3. **`scripts/metrics-weekly.ts`** — prints every §13 metric from DB + Stripe. A script, not an admin dashboard; founder-run is correct at n=30–50 coaches.

**Done when:** a queue action in staging writes a `PriorityResolution` row; the weekly script prints every §13 row; no client-side analytics SDK or email pixel exists anywhere. *(Note: queue actions have no server write today — north-star rows begin once C4's actions land, so the baseline window is weeks 8–10.)*

### 4.1 Stripe Checkout + account lifecycle (C1)
- Checkout for Starter/Pro; **webhook with signature verification, processed-event-id idempotency, and Stripe-as-source-of-truth** (on every event, re-fetch the subscription and overwrite local state — never increment locally; R16). Raw-body access via `await req.text()` works in App Router — no infra blocker.
- The `stripe` SDK is a new dependency — **rule 4 written reason: hand-rolling payment-webhook signature verification to save one dependency is false economy** (§12.6). Note: the existing `Plan`/`Subscription` models are the coach's *client-billing book*, not Metron-billing-the-coach — a `CoachSubscription` model is net-new (schema batch C).
- **Entitlement gating deferred, deliberately**: the founding cohort is all on founding-Pro anyway, so the §8 tier matrix ships as **client-cap enforcement only** (at invite time); the full gating layer (analytics windows, report formats) is built when the second pricing tier has real users. Stated here so it isn't discovered in week 8.
- **Cancel in ≤2 clicks** from coach settings via the Stripe Billing Portal (covers cancel/card/invoices/plan-change — downgrade handled free). **Over-cap downgrade rule decided now: read-only beyond the cap, never deletion.** Archived clients don't count against caps (normal churn must not be a pricing bug).

**Done when:** test-mode Checkout completes for Starter and Pro; the webhook persists subscription state and is idempotent under event replay; the client cap is enforced at invite time; cancel is reachable in ≤2 clicks via the Billing Portal; an archived client provably frees a cap slot.

### 4.2 Ops pack (C1b) — required before/with first payment (~3–4 founder-days)
Terms + Privacy pages (health-adjacent check-in data; coach owns the data; deletion on request; no pixels; no resale) · refund sentence on the pricing page (30-day no-questions recommended) · `support@` + `/help` page with a 24h-weekday response SLA + founding-cohort office hours · incident-comms runbook (one page: who emails affected coaches, within what window, with what template) · verify `app/api/exports/*` actually covers WorkoutLog/Checkin/messages ("export-anywhere" is canon — if it doesn't, closing that is in-window) · documented manual deletion path (founder-run script, ≤30 days, promised in the Privacy Policy). **Deferred ops (90–180d):** changelog, in-app tours, status page, helpdesk tooling, automated GDPR pipeline, self-serve pause (handled via support manually).

**Done when:** Terms + Privacy are live and linked from Checkout; the refund sentence is on the pricing page; `support@` + `/help` exist with the stated SLA; the incident runbook is written; the export routes demonstrably cover WorkoutLog, Checkin, and messages.

### 4.3 "Your Monday queue" email digest (C2)
The queue is brilliant but only works if the coach remembers to open it; the digest makes the differentiator unavoidable.
- **Scheduler decided**: Vercel Cron (`vercel.json` — none exists today) hitting `/api/cron/monday-digest` guarded by `CRON_SECRET`. Hobby-tier limits (2 crons, daily granularity, ±1h timing) mean **one global Monday send window first**; per-coach-timezone 6am needs an hourly cron (paid tier or GitHub Action fallback) — staged honestly.
- **Timezone (R17)**: `Coach.timezone` exists in the schema but defaults `"UTC"` and **onboarding never sets it** — capture `Intl.DateTimeFormat().resolvedOptions().timeZone` at sign-in/onboarding. Domain pre-warmed by B2's transactional sends.
- Send-log table for idempotency (no double-send on cron retry); one-click unsubscribe via the existing `NotificationPref` model + signed-token route + `List-Unsubscribe` header (Gmail requirement); digest is a timestamped snapshot linking into the live queue.
- Hand-rolled HTML template (the documented token-rule exception). Empty queue → the calm "every client reviewed" variant.
- Client nudges (workout assigned · check-in due · coach message) ride the same email infrastructure. Push waits for evidence clients miss emails (§12.15).

**Done when:** every opted-in coach gets exactly one digest Monday a.m. matching their live queue at send time; unsubscribe is immediate; clicks land on `/coach?src=digest` and count server-side.

### 4.4 Reports (C3) — print-CSS, confirmed cheap
The approach exists in-repo: `app/coach/reports/clients/[id]/print/page.tsx` already renders db + session + `@media print` CSS + `window.print()`. The actual gap is the **content page still imports `lib/demo-data.ts`** — rewire to the engine, add the coach-toggleable "Built with Metron" footer, persist `GeneratedReport` rows. "Weekly auto-draft" = cron-created `GeneratedReport` rows linking to the print view — **not** server-rendered PDF files. Headless Chromium (~50 MB lambda) and PDF-writer libs both fail the no-deps spirit; print-CSS is the decision (§12.7). Season Arc ships **only** as this report's header if it fits inside C3's budget — not as a separate item.

**Done when:** one tap from the profile produces a printable report whose every number matches the on-screen drilldowns, in the client's discipline vocabulary with disclosure footnotes, <60 s, zero configuration (bar #8).

### 4.5 Quick replies + queue→reply deep link (C4)
Saved reply templates in the composer (SavedReply — schema batch C); priority items deep-link to the profile with the check-in card expanded and composer focused. One tap from queue to typing (bars #1/#2). **Segment broadcast: cut** — coaches message "all my runners" monthly at best, the §6.1 bulk nudge covers the real weekly need, and templated broadcasts break "my voice in the inbox."

**Done when:** a saved reply inserts in ≤2 taps from the composer, and a queue item deep-links to the profile with the check-in expanded and the composer focused — one tap from queue to typing (bars #1/#2).

### 4.6 Closing the loops (C5)
- **Check-in loop**: client sees "reviewed" when the coach opens it — **coach-side toggle, default off** (R25: read receipts put the coach under surveillance; their choice). The "he usually replies within a day" computed-latency line from v1 is **cut** — the system would be publishing an SLA in the coach's name.
- **Inline PR moments**: quiet underline + mono caption (`New best — e1RM 142.5 kg · previous 140, Mar 14`), once, never on revisit; coach-side PR rail (half-exists: `recentPRs`, `dashboard-strip.tsx`).
- **Reconcile the two PR definitions (R24)**: the dashboard fires on raw `loadKg ≥ prev + 2.5` with no upper bound; the plan's copy promises e1RM-based. One definition (e1RM-based), with a **plausibility band**: jumps >~10% over previous best route to a coach-side "review this set" instead of a client celebration. Depends on the A2 edit route.
- **PR Card (shareable image): deferred out of the 90** — it ships only after PR detection survives the golden harness on real data, and when it ships, the **coach's name leads, Metron wordmark quiet** (clients should advertise their coach; the coach advertises Metron).
- Client Sunday recap (template copy above the check-in form, driving completion). The coach-side recap is **cut — the digest *is* the coach recap**; v1 was building the same artifact twice.

**Done when:** a PR in a just-logged session renders the inline moment exactly once (never on revisit); the coach rail count matches `recentPRs`; "reviewed" appears only after the coach opens the check-in and only if their toggle is on; the PR definition is e1RM-based with the plausibility band verified by fixture.

### 4.7 Calm pass (C6) — trimmed to what compounds
`loading.tsx` per route group (static `--bg-skeleton` blocks, slow opacity pulse, no shimmer) · optimistic message-send/check-in-submit with inline "Failed — retry" · **one Toast primitive** (bottom of PhoneShell, `aria-live="polite"`, 6 s) for snooze/dismiss/delete/unassign undo only — never praise · the five highest-impact UX_AUDIT moves, **named**: (1) demote ALL-CAPS micro-labels, (2) borderless inner cards, (3) single primary action per card, (4) tone-dot audit, (5) section whitespace · empty states that talk (§6.1) · pagination on list endpoints (`take: 50` + cursor) · PhoneShell `transform: scale()` clamp for short viewports (the frame clips on 13" laptops today) · new tokens `--bg-skeleton`, `--bg-overlay`, `--focus-ring` (+ `docs/v1/05` via canon-curator).

**Done when:** the five named moves are individually checked off; every route group has `loading.tsx` + `error.tsx`; message send and check-in submit survive a forced network failure with a visible inline retry; snooze/dismiss/delete each show a 6 s undo that restores state; list endpoints paginate; the PhoneShell clamp renders the full frame on an 800 px-tall viewport.

---

## 5 · Phase D — moat depth (weeks 10–13)

### 5.0 Schema batch D (D1)
`WorkoutLog.durationMin` + `WorkoutLog.sessionRpe` (**the highest-leverage schema ask — unblocks sRPE, the load backbone for functional/HYROX/team/general and the unified hybrid-load chart**) · structured `result` (time-or-score) + `rxOrScaled` on benchmark efforts · station-split logging structure (HYROX bottleneck needs per-station times) · check-in additions: structured pain-region picker; team availability status (full/modified/out). Each lands only if its consuming D3 flagship makes the cut. **Honest caveat (data lag):** sRPE metrics read "not enough data" until clients have logged durations for weeks — no backfill is possible; the §6.1 "pillars waking up" pattern must cover this in the UI.

**Done when:** batch-D migrations apply null-safe to a copy of prod data; `docs/v1/06` updates ship in the same change set; the logger captures duration + sRPE on new logs.

### 5.1 Depth that closes sales (D2) — split honestly
1. **sRPE session-load backbone** (Foster 2001; Impellizzeri 2004 — the most defensible no-device load metric; cite it proudly). Spans schema + logger UI + engine + drilldowns — its own workstream.
2. **Adherence-quality composite** — completion, intensity fidelity vs prescribed, volume fidelity, distribution (spread vs weekend-clumped). Pure description against the coach's own plan; the plan is ground truth. The most coach-respected feature in the analytics backlog; needs B1's prescription data.
3. Strength **Precision rework** (relative-intensity distribution — today Precision is adherence % wearing a different label): **slides first if Phase D compresses.**

**Done when:** adherence-quality renders all four named dimensions for any client with an assigned program; sRPE × duration drives the Load pillar for functional/HYROX/team/general clients; golden fixtures cover both.

### 5.2 Flagship drilldowns (D3) — capped at five
One flagship per manual-native discipline, full rigor (disclosure, confidence tier, golden fixtures, reconstructible), **nothing else from the v1 catalog (verdicts preserved in §7) ships in the 90**:
- **HYROX: station bottleneck ranking** (seconds lost vs target splits — the single view that closes HYROX sales).
- **Strength: relative-intensity distribution** (with D2.3, or its precursor view).
- **Functional: benchmark-WOD progression** (same-WOD, Rx-aware repeat comparison).
- **Team: sRPE weekly load + fixture-anchored monotony.**
- **General: minimum-effective-dose tracker** (WHO 2020: ≥2 resistance sessions, ≥150 active min/wk — rock-solid citation, perfect persona fit).

The rest of the v1 catalog (RPE-calibration drift, pattern-balance ratios, work-capacity density, compromised-running decay, race projection, readiness z-scores, pain-trend escalation, deload signal stack, within-person mood association, consistency quality, milestone ladders, functional battery, running/cycling sets) moves to the 90–180 backlog **with its verdict table preserved in §7** — the science triage survives; only the schedule changed. Running/cycling stay deliberately light (Bet 5): ramp %, RPE-based 80/20, FTP staleness — don't market depth the data can't fuel.

**Done when:** all five flagship views demo from seed data with a disclosure entry each; every remaining manual-native discipline × pillar cell renders either a computed view or an honest data-quality state — no placeholders.

### 5.3 Monday Review Mode v1 (D4) — simplified; first to slip
90% of the value is queue → evidence → reply on one screen — and that's C4. v1 Review Mode = the queue with an expanded card, a "next" affordance, and exactly two actions per item: **send quick-reply draft · snooze with reason** (both write `PriorityResolution`). "Apply deload template" implied builder integration — scope creep hiding in one bullet; deferred. The **Decision Ledger v1 is a byproduct, not a feature**: C0 rows listed on the client profile timeline. Outcome attribution ("→ ACWR back to 1.1 within 10 days") is v2 — it needs after-the-fact re-measurement and is where this becomes an L. Capture the data now (it compounds into the switching cost); draw the pretty timeline later. **This whole item is the pre-named first slip if Phase D compresses (§10.5) — the headline becomes "computed queue + Monday digest," which is true and shipped.**

**Done when:** the full queue is processable one item at a time with both actions executable, every resolution writes a `PriorityResolution` row visible on the client profile, and the emptied queue renders the earned-stillness state.

### 5.4 Auto-flag after 2 consecutive misses (D5)
The remaining half of the missed-session family (states shipped in B5). Rides on `SessionStatus`; surfaces in the queue with clinical copy ("3 missed sessions, no check-in in 2 weeks" — the churn-revenue framing lives in marketing and the coach digest only, never in-product where a client might see a shared screen; R26).

**Done when:** two consecutive misses provably create a priority item on seed data, with the clinical copy.

---

## 6 · UX — first hour, first week, and what was cut

### 6.1 First-session friction (where trials die)
1. **Post-invite dead air** → "While you wait": copy/resend invite link + a 3-item setup checklist (build a program · set availability · add key exercises) with done-checks.
2. **Sample athlete** (§12.5 — recommended yes): one read-only, clearly-badged client so a trial coach *feels* the analytics moat before two weeks of real data exist. Conflicts with phasing out `demo-data.ts` — note that `demo-data.ts` is still load-bearing in **five** files: the builder, the reports content page, `clients/scan`, `exercises/[id]`, and `clients/[id]/program`. B1 rewires the program surfaces (including `clients/[id]/program` and `exercises/[id]` via its library work), C3 the report, scan is cut — so §12.5 must be decided **before B1 starts deleting**.
3. **Queue → reply deep link** (C4) — the highest-leverage UX item in the plan.
4. **Smart defaults**: invite pre-selects the coach's dominant discipline; check-in cadence defaults Sunday (field lands in schema batch B); services 60 min; availability one-tap "weekdays 9–5"; **onboarding captures timezone, units, and cadence** (load-bearing for C2, §3.1, and the §13 completion metric).
5. **One bulk action, not a system**: "Nudge all awaiting check-in" from the Reviews-due stat → one pre-filled, editable message.
6. **Client first-run**: "Alex is building your program — we'll notify you" (never blame the client); allow a freeform day-one session log so data flows immediately.
7. **Pillars waking up**: muted tiles carry forward-looking copy ("Load ready after 3 more sessions") and transition muted→toned once at threshold. Converts the honest-uncertainty rule into anticipation — and doubles as the sRPE data-lag treatment (§5.0).
8. **Earned stillness**: an empty queue renders the *existing* `OrbitalPillars` + "Every client reviewed. Next check-ins arrive Sunday."
9. First-visit one-cycle pulse on the "How to read this" chevron (localStorage flag) — teaches the killer pattern without a tour.

### 6.2 Cut from the 90 days (coach-review verdicts — recorded so each "no" is deliberate)
| Cut | Why |
|---|---|
| Command palette + vim keys | The product renders in a PhoneShell; Monday triage happens on a phone. A founder/HN feature buying zero coach minutes. Revisit only if desktop coaches ask by name. |
| Roster Constellation (and `clients/scan` rework) | The queue already answers "who needs attention" in ranked order; a radial scatter of the same data is a second, worse answer at 25 names. If one signature visual ships, it's the **Season Arc inside the C3 report** — a screenshot that lives in an artifact coaches actually send. |
| Long-press peek | Undiscoverable, fights iOS scroll habits, row→profile is already one tap. |
| View Transitions API | Fails the audit's own test ("does it help the coach decide faster?"). Decoration with partial support. |
| Milestone timeline | "10th check-in" is a log nobody opens; PRs + e1RM bands already surface what matters. |
| Segment broadcast | §4.5. |
| Coach-side weekly recap | The digest is the coach recap; v1 built it twice. |
| PR Card image, full Ledger timeline, quarterly/annual artifacts, PWA/push, media uploads | Deferred with conditions — see §4.6, §5.3, and register rows §12.3 / §12.15. |

---

## 7 · Analytics catalog — verdicts preserved (build = §5; the rest is 90–180 backlog)

The science triage from v1 stands; only scheduling changed. Composites:

| Composite | Verdict | Condition |
|---|---|---|
| **Adherence quality** | **Ship (D2)** | The plan is ground truth; pure description. |
| Monotony & strain | Ship (thresholds fixed in A3) | Descriptive only; no injury-prediction claims. |
| Plateau/stall detection | Backlog | "No detectable change in 6 weeks" — honest framing only. |
| Readiness-from-check-ins | Backlog, two hard conditions | Within-person z-scores vs own 28d baseline only; a conversation flag, never an auto-prescription. (Saw, Main & Gastin 2016 — better footing than wearable readiness scores; a marketable irony.) |
| Pain-trend escalation | Backlog (needs D1 pain-region) | Escalation rules only; never diagnosis. |
| Deload timing | Backlog, "signal stack" only | "3 of 4 deload signals active — consider a deload." Coach decides. |
| Goal-trajectory projection | **Pre-nominated cut — last, or never** | If ever: ≤8–12 wk horizon, uncertainty cone, no date. |
| Population norms / cross-client grading | **Never** | Noise at this scale + the shame dynamics Bet 4 rejects. Everything stays self-referential. |

Standing invariants (the credibility checklist): every metric has a disclosure (formula verbatim, source + year, caveat, confidence tier) · code–canon formula parity as a CI-adjacent gate · every headline reconstructible by hand from the Sessions tab beneath it · metric versioning ("Formula updated 2026-06: …") — coaches forgive evolution, not silent rewrites · units never mix on one axis · no derived number without a logged measurement in its lineage.

The positioning this earns: *"Every number shows its formula, its source, and what it can't tell you. Our readiness signal cites a systematic review; most wearables' don't."*

---

## 8 · Business model

### 8.1 The re-base: Starter is the delivery layer; Pro is the decision engine
`docs/v1/15` still gates Pro on "AI" — removed from the vocabulary by Bet 3/T-03. The new spine:

| | Starter $29 | Pro $79 | Studio from $249 |
|---|---|---|---|
| Clients | 15 | 60 | 250, then $1/client |
| Core (programs, calendar, inbox, check-ins, logger) | Full | Full | Full |
| Priority queue | **Yes — never gate the hook** (default weights, 30-day window) | 90-day window + tunable weights (later) | + per-coach views |
| Analytics | Tiles + basic drilldowns | **Full drilldowns, Decision Briefs, resolution history** | + roster audit |
| Reports | HTML | **Print/PDF + weekly auto-draft** | + white-label |
| Payments | — | Payment-on-book; per-client billing when N6 ships | + flat-fee override |
| Migration | Self-serve CSV | **Concierge included** | Concierge + onboarding call |

Upgrade trigger: "I want the full evidence engine and my Fridays back" — true at 12 clients, not only at 16. **In the 90 days, only the client cap is enforced** (founding cohort is all founding-Pro); the full entitlement layer is deliberately deferred (§4.1).

### 8.2 Mechanics
- **Annual** default-displayed (monthly one toggle away), 2-months-free; **price-lock promise** ("your price never rises while subscribed").
- **Founding offer, restructured** (corrected attribution: the $9-lifetime idea comes from the strategy doc's Bet 6, not `docs/v1/15`): **$9/mo for 12 months, then 50% off Pro for life, first 100 coaches, in exchange for concierge migration + a case study.** An exchange, not a giveaway; preserves LTV on the exact cohort most likely to be advocates.
- **Coach-pays stays absolute** — clients never get a bill from Metron; no incumbent can say that line.
- **Connect-fee contradiction resolved**: the subscription has zero required payment fees; the 3% + $0.30 applies only to the *optional* per-client billing product (a service, not a tax), disclosed, with the $100/mo flat-fee cap extended to Pro. Nothing required is metered; the one optional fee has a published ceiling.
- Pricing page shows Studio as **waitlist** (honest-copy rule); cancel-in-2-clicks and the refund sentence ship with C1b.
- **Cost-discipline claim, corrected**: "$0 LLM/inference spend" (the email provider is a flat-fee third-party service — the v1 "$0 AI + API" headline would have become false the week C2 shipped).

### 8.3 Retention = the ritual + the archive
Ritual: Monday digest → queue (protect its precision obsessively — the maturity gate exists because two wrong flags = a cancelled subscription) → "decisions actioned this week" count (C0) → monthly report (C3). Archive: computed pillar history, templates, resolution history — switching costs that compound while the export door stays wide open (the open door is why people stay).

---

## 9 · Growth — five 90-day moves (confirmed solid in review; one addition)

1. ***The Coach OS* newsletter** with the lead magnet "The Monday Morning Triage" — the priority-score framework as essay + free spreadsheet. Attracts the coach drowning in Sheets; the pitch is "this, computed automatically, every Monday." *750 subscribers, 3% trial opt-in.*
2. **Hand-recruit the founding cohort** — 30–50 S&C/hybrid coaches off TrueCoach/Trainerize, concierge-migrated, founding price, weekly office hours. *30 paying; ≥80% with a client logging within 7 days.* **Addition (R28): intake capped at ~3 migrations/week, gated by founder capacity; CSV self-serve is the default path; GTM time-boxed to one fixed weekly block.**
3. **Honest-pricing calculator** — "the real cost of TrueCoach/Trainerize/Everfit," interactive; claims only shipped features. *500 organic visits/mo.*
4. **One HYROX pilot** — a single affiliate gym or prep coach, free Pro + concierge for a documented case study. *≥10 athletes logging.*
5. **Podcast circuit, evidence-led angle** — "ACWR doesn't predict injury — what coaches should actually track." *3 recorded appearances.*

Viral loops (ranked): report footers ("Built with Metron") → give-a-month/get-a-month referral → public template links → case-study wall → NSCA/CSCS (slow burn) → HYROX affiliates. Not doing: paid acquisition, influencer deals, client-side invite gamification, fake scarcity, email tracking pixels.

---

## 10 · The 90-day sequence (v2)

Effort: S ≈ ½–1 d, M ≈ 2–4 d, L ≈ 1–2 wk (agent-assisted solo). Every item carries a "done when" in its section above.

### Phase A — integrity (weeks 1–2, hard timebox; disclosures are the only permitted spillover)
| # | Item | Effort | §
|---|---|---|---|
| A1 | clientGrade + readiness-divergence fix + today's-session lead + timestamp/dedupe + reduced-motion | S–M | 2.2 |
| A2 | requireSession/requireOwnership/withApiHandler + 401-everywhere sweep + rate limit + log edit route + seed/migrate/env/health + error.tsx | **L** (split A2a criticals / A2b logging-shape) | 2.1 |
| A3 | 7 formula fixes + week-bounds helper + 6 headline disclosures | M | 2.3 |
| A4 | Golden harness (`tsx --test`, hand-computed fixtures, CI gate) | M | 2.4 |
| A5 | Token sweep (+ email-template exception noted) | S | 2.5 |
| A6 | **Founder decision session #1** (schema A+B, email, units, sample athlete) | — | 2.6, §12 |

### Phase B — the hands (weeks 2–6)
| # | Item | Effort |
|---|---|---|
| B0 | Schema batch B (10 items, one approval) + `docs/v1/06` | S build + gate |
| B1 | Builder core loop (greenfield; local-first state divergence documented) | **L** |
| B1b | Builder win-set: parser, ghost carry-forward, %-e1RM + plausibility, bulk delta, supersets, rounding | **M** (fast-follow; parser may slip to C) |
| B2 | Auth hardening + Resend transactional email (domain warming starts) | M |
| B3 | CSV import (units column, alias mapping, dry-run, batch undo) + queue maturity gate + concierge playbook | M+ |
| B4 | Templates 1–2/discipline + sports-scientist review gate | S–M |
| B5 | Offline logger (clientKey upsert) + receipt + session states (skipped/rescheduled/coach-logged/paused) + swap-as-message | M+ |
| B6 | Postgres + backups + restore rehearsal | S–M |
| B7 | Onboarding capture (tz / units / cadence) + sample athlete (read-only, badged) + post-invite "while you wait" + client first-run copy & freeform log (§6.1). *Done when: onboarding writes timezone/units/cadence to the coach record; the sample athlete renders read-only with a visible badge and appears in no metric or queue; the post-invite state shows the copy-link + 3-item checklist; a freshly invited client can log a freeform session on day one.* | M |

### Phase C — money + ritual (weeks 6–10)
| # | Item | Effort |
|---|---|---|
| C0 | **Instrumentation**: PriorityResolution + Event tables + metrics script (schema batch C with C1's CoachSubscription + C4's SavedReply + `Checkin.reviewedAt`) | S–M |
| C1 | Stripe Checkout + webhook idempotency + client-cap + billing portal + archive rules | M–L |
| C1b | Ops pack (Terms/Privacy, refund line, support@, runbook, export verify) | S (founder-days) |
| C2 | Monday digest (Vercel cron + CRON_SECRET, tz capture, send-log, no pixels, List-Unsubscribe) | M+ |
| C3 | Reports off demo-data + print-CSS + footer + GeneratedReport (+ Season Arc header if it fits) | M |
| C4 | Quick replies + queue→reply deep link | S–M |
| C5 | Check-in loop (reviewed-toggle default off) + inline PRs (e1RM-based + plausibility band) + client Sunday recap | M |
| C6 | Calm pass: loading/error/empty + Toast undo + optimistic sends + the five named UX_AUDIT moves + pagination + PhoneShell clamp + tokens | M+ |
| C7 | First-week polish: smart defaults, bulk nudge, pillars-waking-up, earned stillness, chevron pulse (§6.1). *Done when: each named §6.1 item (4, 5, 7, 8, 9) is individually demoable on seed data — defaults pre-fill, the nudge sends one editable message to all awaiting check-in, a muted tile shows forward-looking copy and transitions once at threshold, the empty queue renders the stillness state, the chevron pulses exactly once per browser.* | S–M (slips with C6) |

### Phase D — moat depth (weeks 10–13)
| # | Item | Effort |
|---|---|---|
| D1 | Schema batch D (durationMin, sessionRpe, result/rxOrScaled, station splits, pain region, availability status) | M + gate |
| D2 | sRPE backbone + adherence-quality (Precision rework slides first) | L |
| D3 | Five flagship drilldowns (capped list, full rigor each) | L |
| D4 | Review Mode v1 (expanded card + next + 2 actions) + Ledger-as-byproduct on profile | M — **first to slip** |
| D5 | Auto-flag after 2 misses (clinical copy) | S |

### 10.5 Does it fit? (honest math)
Re-estimated by the S/M/L key, including B7/C7 and A2's true size (L): A ≈ 2.5–3 pw (the 2-week timebox holds only because A2b's logging/error-shape and the disclosure long-tail are pre-authorized spillover into B) · B ≈ 6–6.5 · C ≈ 4.5–5.5 · D ≈ 3.5–4.5 → **≈ 16.5–19.5 person-weeks against 13 wall-clock weeks.** Agent parallelism compresses wall-clock (B2/B3/B6/B7 run alongside B1), but founder review (schema gates, template content, disclosure sign-off, pricing copy) is serial. **It fits only with the pre-named slips honored, in this order:** (1) D4 Review Mode UI (C0 + C4 already deliver the loop and the data), (2) B1b text parser (ghost + %-e1RM stay), (3) C6 + C7 trimmed to error/loading/Toast + two audit moves + smart defaults, (4) D2 Precision rework, (5) D3 drops to three flagships (HYROX, strength, general). The core that never slips: **B1 loop, units, B3 migration, B7's capture fields (load-bearing for C2 and §13), C1 money, C2 digest, C3 reports, D2 sRPE + adherence.**

### 10.6 Killed / deferred (each "no" is deliberate, revisitable, and recorded for `docs/v1/19`)
- **Kill this cycle:** N2 LLM brief-wiring (contradicts Bet 3; deterministic differentiator already shipped) · command palette · Roster Constellation · long-press peek · View Transitions · milestone timeline · segment broadcast · coach-side recap · email open-tracking.
- **Defer 90–180:** N4 multi-coach orgs (revisit at ≥3 real Studio prospects) · N6 Stripe Connect (when Pro coaches ask by name) · PR Card image (after PR detection survives real data; coach's name leads) · full Decision Ledger timeline with outcome attribution · drag-reschedule · PWA install + web push (when founding-cohort clients demonstrably miss emails) · media uploads (links-only until then) · group/semi-private sessions · injury-status machine · assessment-day entity · entitlement gating layer · coach-tunable weights · white-label, marketplace, native iOS · goal-date projections, population norms (never, per §7).

---

## 11 · Risk register (extends `docs/v1/19` R1–R10; mitigations are build-tasks inside the phases they protect)

**The three most likely to derail the 90 days:**

1. **Migration-corruption cluster (R11+R21+R12+R13).** The GTM funnels TrueCoach coaches through a CSV import into a kg-only schema keyed on free-text exercise names, with no log editing and no undo. If e1RMs arrive wrong-by-2.2× or fragmented, the *only differentiator* discredits itself in the first session. Mitigations (all in B3/B0/A2): units column, alias mapping, dry-run preview with computed consequences, `importBatchId` undo, log edit route. **Decided before B3, not in Phase D.**
2. **Founder calendar collision (R28+R29).** Concierge migrations + office hours + newsletter + ten gating decisions land in the heaviest build weeks. Mitigations: intake cap ~3/wk; CSV self-serve default; one fixed weekly GTM block; **decide-by dates on every §12 decision with auto-adopt of the written recommendation on silence**; pre-agreed sacrificial slips (§10.5).
3. **Engine trust in week one of real data (R27+R15+R24).** Cold-start flag noise, duplicate logs from offline retries, and unbounded PR celebrations all strike in the first fortnight and present identically to the coach: *the numbers are wrong*. Mitigations (≤1 day each, shipped inside the features they protect): queue maturity gate, `clientKey` idempotency, PR plausibility band.

| # | Risk | Item | Sev | Named mitigation |
|---|---|---|---|---|
| R11 | Import corrupts engine at hello | B3 | H | Dry-run preview + units column + `importBatchId` 24h undo |
| R12 | Free-text exercise names fragment e1RM | B0/B3 | H | Alias/taxonomy table pulled to B; mapping UI; merge tool |
| R13 | No log edit → typos permanent | A2 | H | PATCH/DELETE `/api/workout-logs/[id]` before any PR/receipt feature |
| R14 | %-e1RM autofill prescribes dangerous load | B1b | H | Plausibility gate (>15% source-set jump excluded until confirmed) + provenance line under every autofilled load |
| R15 | Offline retry duplicates logs → false ACWR | B5 | H | `clientKey` unique upsert (schema batch B) |
| R16 | Stripe webhook loss/replay | C1 | M | Signature verify + processed-event ids + re-fetch-and-overwrite (never increment locally) |
| R17 | Digest mis-timed (all coaches "UTC") / spam-foldered | C2 | H | Capture browser tz at onboarding; warm domain via B2 transactional sends; List-Unsubscribe |
| R18 | Auth-optional fall-through (not just IDOR) | A2 | H | "Missing session ⇒ 401 everywhere" via one shared helper |
| R19 | Templates ship sport-science errors | B4 | M | Sports-scientist review gate vs `docs/v1/08`; "starting point" label |
| R20 | Mixed week semantics (UTC vs rolling) | A3 | H | One `weekBounds(coachTz)` helper; documented rule |
| R21 | kg/lb absent; US data corrupted | B0 | H | kg canonical + edge conversion + `unitPreference`; CSV units column — or an explicit UK/EU/AU-first decision |
| R22 | Client transfer between coaches unsupported | post-90 | L–M | Deliberate deferral recorded; support-handled; ledger rows stamped `coachId` |
| R23 | Golden fixtures generated from the engine enshrine its bugs | A4 | M | Hand-compute expectations from `docs/v1/08` worked examples |
| R24 | PR fires on garbage (raw-load rule, no bound, no edit) | C5 | H | One e1RM-based definition + plausibility band + cool-off; depends on R13 |
| R25 | Read receipts/latency copy surveil the coach | C5 | M | Coach toggle default-off; latency line cut |
| R26 | "Quitting you" framing leaks via shared screens | D5/C2 | M | Clinical in-product copy; revenue framing only in marketing + coach digest |
| R27 | Queue cold-start noise on migrated rosters | B3 | H | Data-maturity gate in `rankRoster` + "building baseline" items |
| R28 | Founder double-booking | §9 | H | Intake cap; fixed GTM block; sacrificial slips pre-agreed |
| R29 | Decision-stall deadlock (ten gates) | §12 | H | Decide-by dates; auto-adopt written recommendations on silence |
| R30 | Phase A scope absorbs unknowns | A2/A3 | M | Centralized helpers, not 39 hand edits; 2-wk timebox; disclosures-only spillover |

---

## 12 · Decision register (each: recommendation · decide-by · what it blocks)

| # | Decision | Recommendation | Decide by | Blocks |
|---|---|---|---|---|
| 1 | Schema batch A+B (rate-limit table; prescription model, units, clientKey, importBatchId, alias table, SessionStatus/Client.status, auth tokens, checkinCadence, FK indexes) | Approve as specced; `docs/v1/06` updated per batch | End wk 1 (A6) | B0→B1/**B2** (item 7 is B2's token models)/B3/B5/B7 |
| 2 | Email provider | **Resend via raw `fetch`** (zero npm deps; deliverability can't be hand-rolled — the rule-4 written reason) | End wk 1 | B2, C2 |
| 3 | Exercise demo videos + form-video media | **Links-only** (URL field on exercises; links in message text — zero schema cost). Upload storage revisited on paying-coach demand | End wk 2 | B1, C4 |
| 4 | Units policy | **kg canonical, edge conversion, `unitPreference`** — or explicitly UK/EU/AU-first (then it's a market decision, not an omission) | End wk 1 | B0/B1/B3/B5 |
| 5 | Sample-athlete demo mode | **Yes** — one read-only badged client; resolves the `demo-data.ts` phase-out plan (demo-data is still load-bearing in five files — builder, reports content, scan, `exercises/[id]`, `clients/[id]/program`; decide before B1 deletes it) | Before B1 | B1, C3, §6.1 |
| 6 | Stripe SDK | **Official SDK** with the rule-4 written reason (payment-webhook crypto is false economy to hand-roll) | Start of C | C1 |
| 7 | PDF approach | **Print-CSS** (shell already proven in-repo); auto-draft = GeneratedReport rows | Start of C | C3, §8 copy |
| 8 | Scheduler | **Vercel Cron + CRON_SECRET**; global Monday window first, per-tz later | Start of C | C2 |
| 9 | Test runner | **`tsx --test`** (already a dep; node:test underneath) | Wk 1 | A4 |
| 10 | Founding offer | $9/mo first year → 50% off Pro for life, first 100, concierge + case study exchange | Before pricing page | C1, §9 |
| 11 | Over-cap downgrade rule | Read-only beyond cap, never deletion | With C1 | C1 |
| 12 | Schema batches C & D | Approve at phase starts (C0 tables; D1 list) | Wk 6 / wk 10 | C0/C1/C4/**C5** (`Checkin.reviewedAt`); D1–D3 |
| 13 | PhoneShell vs `RESPONSIVE_PLAN.md` | Keep PhoneShell (CLAUDE.md rule) + scale clamp; treat the responsive plan as Proposed | Any time before C6 | C6 |
| 14 | Canon updates via canon-curator | `18`: drop N2, mark T-01..03 shipped, resequence N4/N6 · `15`: Pro re-base, founding offer, Connect framing, price-lock · `08`: every A3/D formula + disclosures · `05`: tokens, client-grade vocabulary, docs-vs-CSS drift · `06`+`10`: schema batches + check-in structure · `19`: §10.6 deferrals + §11 register | Rolling, with each batch | Doc-update triggers (CLAUDE.md §8) |
| 15 | Service worker / PWA / push posture | **B5 ships with no service worker** (localStorage queue + online-event retry covers the real failure); manifest + minimal SW + push deferred until founding-cohort clients demonstrably miss email nudges | With B5 | Confirms B5 unblocked; backs the §10.6 deferral |

**Meta-rule (R29):** every decision carries its written recommendation; if a decide-by date passes without a ruling, the recommendation auto-adopts and is logged in `docs/v1/19` as a revisitable default. The plan never stalls on an unanswered question.

---

## 13 · Success metrics (instrumented, measurable, honest)

All measured via C0 (`PriorityResolution`, `Event`, weekly script) + Stripe + founder log. No client-side analytics SDK; no email pixels (first-party `?src=digest` only).

| Theme | Metric | 90-day target | Via |
|---|---|---|---|
| North star | Weekly decisions actioned per coach | Baseline wks 8–10 (rows begin when C4's actions land), then target from baseline | PriorityResolution |
| Switching | New coaches with ≥1 client logging ≤7 days | ≥50% | weekly script |
| | Concierge migrations; median time-to-roster | 25–50; <48h | founder log |
| Retention | Founding-cohort cancellations by day 90 | 0 | Stripe |
| | Month-1 paid retention (≥30d tenure) | ≥95% | Stripe |
| | Digest CTR to `/coach` | ≥40% | `?src=digest` Event |
| | Monday review time (office-hours survey, n≥10, labeled self-reported) | <30 min median | survey |
| Client | Logged vs planned, clients with assigned programs, trailing 28d (post-B1 only) | ≥70% | query |
| | Check-in completion, cadence-set clients, trailing 4 wks | ≥60% | query |
| Moat | User-reported metric discrepancies | 0 | support tag |
| | Golden harness CI-blocking on every engine change | always | CI |
| Guardrails | Client surfaces rendering risk-red (permanent test gate, not telemetry) | 0 | A1/A4 tests |
| Cost | LLM/inference spend | $0 | no keys exist |
| | Third-party services | email provider only, flat fee | invoice |

---

## 14 · v2 changelog — what changed from v1, and why

**Corrections (fact-check):**
1. Security severity raised: not "probable IDOR" — `GET /api/clients/[id]` is **unauthenticated**, and workout-logs/checkins POST accept unauthenticated writes (middleware exempts `/api/*`). `programs/[id]` has the correct pattern to generalize.
2. v2 claimed a /5 math bug in the client readiness score; **v2.1 corrects v2's own fact-check** — the code sums five terms correctly. The real defect is composite divergence (client home: 5 sliders incl. inverted soreness; engine: 4 without). Remedy unchanged: one shared function (A1/A3).
3. New defect found: score components ignore `prefers-reduced-motion` (confirmed line-level; now A1).
4. Cache claim softened: the 5s in-memory cache needs no invalidation machinery; the "synced just now" fix is just rendering `ctx.now` (v1 implied more work than exists).
5. Founding-offer attribution fixed: $9-lifetime comes from the strategy doc (Bet 6), not `docs/v1/15`.
6. "$0 AI + API spend" corrected to "$0 LLM/inference" — the email provider is API spend; the v1 headline would have become false at C2.
7. Confirmed-as-true list: all engine-drift claims, token violations, PhoneShell clipping, zero loading/error files, zero FK indexes, zero test infra, PEI formula, 27 models, builder/logger as mockups.

**Feasibility (architecture review):**
8. The v1 sequence totaled 17–23 pw vs 13 weeks — didn't fit. v2 carries honest math (§10.5), staged B1 (core L + win-set M), and five pre-named slips.
9. Schema approvals split into per-phase batches (B0/C0/D1) — v1 parked all schema in Phase D while B and C silently depended on it.
10. Email-provider decision moved from Phase C to week 1 — B2's password reset needs it, and transactional sends warm the domain for the digest.
11. Technical decisions resolved with recommendations: Resend-via-fetch, Vercel Cron, print-CSS, `tsx --test`, DB rate-limit table, Stripe SDK with written reason, links-only media, no service worker needed for B5.
12. Hidden prerequisites surfaced: PriorityResolution write path (C0) for the north star; SessionStatus entity for missed sessions; prescription model for the builder; B1's local-first state divergence documented.

**Leaner (coach review — justify or cut):**
13. Cut from the 90: command palette, Roster Constellation, long-press peek, View Transitions, milestone timeline, segment broadcast, coach-side recap, PR Card image, "replies within a day" latency line.
14. Simplified: templates 1–2/discipline; swap-exercise = prefilled message; Review Mode v1 = 2 actions; Ledger v1 = byproduct rows; Season Arc only as the C3 report header.
15. Moved earlier: missed-session states (paused/skipped/coach-logged/archived) into B5/B0 — clients miss sessions in week 1, not week 12.
16. Builder spec upgraded from "matches TrueCoach" to "beats TrueCoach": text-first entry, ghost carry-forward, edit-after-assign fork semantics, autocomplete + inline custom exercises, load rounding, bulk delta, superset-through-logger, day mapping, notes-reach-logger, autosave, mobile reorder.
17. **Units (kg/lb) identified as the plan's biggest blind spot** — new §3.1 workstream + decision 12.4; must land before founding-cohort data is written.
18. Ten measurable workflow bars added (§1) as the definition of category-best.

**More rigorous (measurability + risk reviews):**
19. C0 instrumentation added — the north-star metric previously had no write path until week 10; two tables + a script make it measurable from week 6 with zero tracking pixels.
20. Metrics table rebuilt: open-rate → first-party CTR; impossible 90-day retention → founding cancellations + month-1 retention; checklist rows moved into acceptance criteria.
21. Ops pack added (C1b): Terms/Privacy, refund line, support@/SLA, incident runbook, export-coverage verification, restore rehearsal — the minimum to take money honestly (~3–4 founder-days).
22. Risk register §11: 20 entries with named build-task mitigations; top-3 derailers identified (migration corruption, founder calendar, week-one engine trust); every mitigation placed inside the feature it protects.
23. Acceptance criteria: every phase item now has a verifiable "done when" (v2 carried them for 10 items; v2.1 completed all 27).
24. Decision register upgraded: every decision has a recommendation + decide-by date + auto-adopt default (R29) — the plan cannot stall on an unanswered question.
25. Confirmed solid, unchanged in substance: §7 science verdicts, §9 GTM moves, the A→B→C→D phase logic, the kill list for N2/N4/N6, and the anti-list (no streak-guilt, no leaderboards, no social, no paid acquisition).

**v2.1 (same date) — fresh-context verifier findings, all folded in:**
26. Corrected v2's own fact-check on the readiness composite (#2 above) — the only v2 code claim the verifier found wrong. Two cosmetic counts also fixed (27 models; ~4,200 analytics lines).
27. Completed "done when" coverage for every buildable sequence item — 29 including the new B7/C7 (v2 had 10 and claimed full coverage it didn't have; A6 is a decision session and carries none).
28. Restored the lost service-worker/PWA/push decision as register row 15 and repaired the three broken §12 pointers (§3.6, §4.3, §6.1).
29. Scheduled the previously unbudgeted §6.1 cluster as B7 + C7 (~3–6 days) and recomputed §10.5 honestly (≈16.5–19.5 pw, slips re-ordered).
30. Added `Client.checkinCadence` to schema batch B — the §13 completion metric and the Sunday smart-default had no schema home (no cadence field exists in the schema today).
31. Fixed two decision-register dependency omissions (batch B also blocks B2's token models; batch C also blocks C5's `Checkin.reviewedAt`) and re-dated the north-star baseline to weeks 8–10 (rows require C4's actions).
32. Corrected the demo-data dependency count: five load-bearing files, not three (`exercises/[id]` and `clients/[id]/program` added).

---

## Appendix — reviewer transcripts
Round-1 domain analyses, round-2 reviews (fact-check, architecture, coach, measurability, risk), and the v2.1 verification report live in the planning session's transcripts. They contain the long-form material summarized above (per-discipline metric formulas, the full robustness finding list, GTM detail). **Transcripts are session-local; this document is self-contained without them.**
