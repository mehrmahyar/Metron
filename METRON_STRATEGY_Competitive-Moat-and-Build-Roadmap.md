# Metron — Competitive Moat & Build Roadmap

> **Purpose:** A single document that does two jobs — (1) an **investor/positioning narrative** explaining why Metron can win a crowded market, and (2) an **operator build-plan**, sequenced for a solo founder directing AI coding agents, with copy-ready task packets pointing at real files.
>
> **Author's stance:** Product strategy + S&C/sport-science + SaaS design lens.
> **Date:** 2026-06-04
> **Grounding rule:** Every claim about Metron's current state was verified against the actual codebase on the date above (file paths cited). Every market claim carries a live reference (see [References](#references)). Where something is *not built*, it is labelled **façade** or **gap** — not glossed.
> **Format rule (per your request):** Every major decision is presented as **options with pros/cons and a recommendation**, never a single dictated answer.

> **Three hard scope constraints locked for this cycle** (your instruction):
> 1. **Limit AI cost/complexity** — no heavy LLM dependency. Intelligence is rules/template-first.
> 2. **No wearable / third-party API integrations** — no Strava/Garmin/Whoop/Apple Health live sync.
> 3. **No nutrition tracking and no objective sleep tracking** — they add client friction and measure poorly without devices.
>
> These are treated as **strategic focus**, not limitation. The whole document is built around them. See [Bet 1](#bet-1--focus-is-the-moat-do-less-better).

---

## Table of contents

- [Part 0 — The thesis in one page](#part-0--the-thesis-in-one-page)
- [Part I — Market & competitive reality (referenced)](#part-i--market--competitive-reality-referenced)
- [Part II — Where Metron actually stands today (code-verified)](#part-ii--where-metron-actually-stands-today-code-verified)
- [Part III — The winning strategy (decisions, with options)](#part-iii--the-winning-strategy-decisions-with-options)
- [Part IV — The build roadmap (solo founder + agents)](#part-iv--the-build-roadmap-solo-founder--agents)
- [Part V — Metrics, risks & how we'll know we're winning](#part-v--metrics-risks--how-well-know-were-winning)
- [References](#references)

---

## Part 0 — The thesis in one page

**The market is large, growing, and crowded.** Personal/fitness training software is ~$13.8B in 2025, growing ~12% CAGR to ~$43B by 2035 [[FMI]](#references). Hybrid training is now the *majority* preference (72% of gym members) [[FMI]](#references) and HYROX alone has 15,000+ affiliates and is one of the fastest-growing formats globally [[BusinessWire]](#references). The multi-discipline client is no longer an edge case — it's the modal client. That is the wave Metron is built for.

**The incumbents are strong but structurally single-lane.** TrueCoach (fast strength delivery), Trainerize (AI workout builder + full CRM), and Everfit (sleek client app + nutrition + AI) are all good products — but each one assumes you pick one sport, monetises through stacking add-ons that inflate the real bill 40–60% above the sticker [[AssistantCoach]](#references), and treats analytics as *charts you must interpret yourself*. None ships a true multi-discipline data model, and none turns a week of data into a **prioritised list of decisions**.

**Metron's winning wedge is the combination, not any single feature:**

1. **Multi-discipline taxonomy as data, not code** — one app that speaks strength, running, cycling, HYROX, functional, team, and general fitness, with the right vocabulary for each. This is the structural moat: an incumbent can copy "disciplines" as a label but not the data model underneath without a rewrite.
2. **A weekly *decision queue*, not a dashboard** — the product answers "who needs me, why, what next," not "here are 40 charts."
3. **Deterministic, evidence-led intelligence that is cheap to run** — and, given your constraint, *deliberately* not dependent on expensive LLMs. This is a margin and trust advantage, not a compromise.
4. **A focused, calm, no-add-on-tax product** — transparent pricing against an industry of hidden fees; no nutrition/sleep/wearable sprawl to maintain or to confuse the client.

**The honest risk:** the taxonomy is copyable, AI workout generation is now table stakes that we're choosing *not* to chase, and without wearables our endurance value is weaker than Everfit/Trainerize. The strategy below converts each of those into a deliberate, defensible posture rather than pretending they don't exist.

**One-line positioning:**
> *Metron is the calm, multi-discipline decision engine for independent coaches — it turns the training data you already capture into one ranked list of who needs you this week, in the language of each athlete's sport. No add-on tax, no data you have to chase.*

---

## Part I — Market & competitive reality (referenced)

### 1.1 The market is real and the timing is right

| Signal | Figure | Source |
| --- | --- | --- |
| Personal fitness training software market (2025) | ~$13.8B | [FMI](#references) |
| Projected 2035 | ~$43B, ~12% CAGR | [FMI](#references) |
| Gym members preferring hybrid models | 72% | [FMI](#references) |
| HYROX affiliates globally | 15,000+, hundreds/mo added | [BusinessWire](#references) |

**Why this matters for Metron specifically:** the growth is being driven by *hybrid* training and *adaptive/analytics* features — exactly the two things the single-lane incumbents are worst at. The "pick a lane" architecture of TrueCoach/TrainingPeaks is on the wrong side of the dominant trend.

### 1.2 Competitor teardown — updated to 2026, honest

This refines your `Market Analysis` doc with current facts. The tone is deliberately fair: these are good products with real strengths.

| Platform | Genuine strength (2026) | The exploitable weakness |
| --- | --- | --- |
| **TrueCoach** | Fastest manual strength programming; loved sidebar-free week builder; 1,200+ exercise videos [[Trainerize cmp]](#references) | Pricing cliff ($25.99 → $63.99 → $128.99, then "email us"), +5% payment fee [[TrueCoach]](#references); zero proactive intelligence; one-sport vocabulary; weak nutrition |
| **Trainerize** | **AI Workout Builder generates programs from a prompt**; %1RM auto-progression, EMOM/AMRAP/tempo; full CRM; Google Health Connect (Feb 2025) [[Trainerize AI]](#references) | Add-on cost stacking; built for breadth not depth; still single mental model per client; can feel like enterprise software |
| **Everfit** | Most-praised client app; AI workout builder; nutrition/macros; Autoflow automation (+$29/mo); wearable sync (Apple/Garmin/Fitbit/Oura) [[Everfit cmp]](#references) | Deceptive base price — real bill 40–60% higher with add-ons [[AssistantCoach]](#references); grid programming frustrates pure strength coaches; breadth over decision-support |
| **TrainHeroic** | Best-in-class team/weight-room "room" engine; marketplace; leaderboards | Rigid for 1:1 lifestyle/hybrid; dense UI intimidates non-competitive clients |
| **Hevy Coach** | Beautiful consumer-grade logging; social loops; progressive-overload visuals | Thin business backend; limited multi-coach/enterprise depth |

**The single most important 2026 update to your analysis:** **AI program *generation* is no longer a differentiator — it is table stakes.** Trainerize and Everfit both ship it now [[Trainerize AI]](#references)[[Everfit cmp]](#references). Any strategy that positions "AI" generically as Metron's edge is already behind. Metron's AI story must be a *different kind* of AI (decision-support on the coach's own data), and — per your constraint — must be cheap/deterministic. See [Bet 3](#bet-3--intelligence-without-the-ai-tax).

### 1.3 The three durable gaps Metron can own

After the 2026 refresh, three gaps survive scrutiny:

- **Gap A — "Pick a lane" architecture.** No incumbent has a real multi-discipline data model. Hybrid is the majority trend. This is Metron's structural wedge.
- **Gap B — Charts, not decisions.** Everyone shows analytics; nobody ranks *what to do about them*. The "Monday morning triage" job is unserved.
- **Gap C — The add-on tax.** The whole category monetises by stacking modules; the real bill balloons [[AssistantCoach]](#references). A genuinely transparent, focused, no-tax product is a trust wedge — and your scope constraints (no nutrition/wearables/heavy-AI bloat) make that promise *credible* rather than marketing.

Your original "Gap 3 — fragmented training & nutrition" is **explicitly not Metron's gap to close** under the new constraints. We are not unifying nutrition; we are unifying *decision-making across disciplines*. Different, sharper wedge.

---

## Part II — Where Metron actually stands today (code-verified)

This is the honest inventory. It corrects `OVERVIEW.md`, which understates what's shipped in some places and overstates "AI" everywhere.

### 2.1 What is genuinely built (verified)

- **Two full surfaces** — coach (`app/coach/*`) and client (`app/c/*`), iOS-frame on desktop.
- **7-discipline taxonomy in data** (`prisma/schema.prisma` → `Discipline`, `Pillar`; seed), pillar labels adapt per discipline. *This is the real moat and it's already real.*
- **Auth** — sign-in/sign-up/accept-invite routes + `lib/auth.ts`, `lib/auth-edge.ts`, `lib/role-gate.ts` (further than `OVERVIEW.md` claims).
- **Billing scaffold** — `lib/billing.ts`, `Plan` + `Subscription` models, `app/coach/settings/billing`, `/api/subscriptions`, `/api/plans`.
- **Analytics drilldown system** — `lib/analytics/{pillar-configs,drilldown-loader,insights,loaders,cache,types}.ts`, generic per-pillar route `app/coach/clients/[id]/analytics/[pillarKey]`, `components/{pillar-drilldown,interactive-trend-chart}.tsx`, plus cross-pillar `radar/blocks/cohort/goals`.
- **The Metron Score / expressive layer is LIVE** — `components/signature.tsx` exports `MetronScore`, `MiniScore`, `OrbitalPillars`, `ScoreBar`, `HalfGauge`, `grade()`; rendered on `app/coach/page.tsx`, `app/coach/clients/[id]/page.tsx`, **and the client home `app/c/page.tsx`**. The gamified V2 direction you chose is *already partly shipped*.
- **Programs/exercises/calendar/services/inbox/check-ins/workout-logger** — CRUD + persistence (SQLite via Prisma), plus `GeneratedReport`, CSV exports (`/api/exports/*`), GDPR-ish `coach/export` + `coach/delete`.

### 2.2 What is façade (looks done, isn't wired)

- **"AI" is not AI.** There is no `lib/ai`, no Anthropic/OpenAI dependency in `package.json`. `lib/analytics/insights.ts` says it in the first line: *"Template-based coach/athlete insight copy. No LLM."* The "decision brief" on the client profile is static/templated. **This is fine and on-strategy given your cost constraint** — but the *naming and marketing* must stop implying a generative model. See [Bet 3](#bet-3--intelligence-without-the-ai-tax).
- **Priority queue is hand-curated demo data**, not computed (per `docs/v1/13_AI_LAYER.md`). The ranking logic is the single highest-leverage thing to make real.
- **Integrations page is literally "Under Construction"** (`app/coach/settings/integrations/page.tsx` renders a blurred 🚧 overlay). Consistent with your "no wearables" constraint — so this should be *reframed*, not finished (see [Bet 5](#bet-5--data-input-without-wearables)).
- **Pillar values are seeded strings, not computed** (`Pillar.value` is a display string; `docs/v1/08` confirms no live recomputation engine yet).

### 2.3 The three honest weaknesses (and the reframe)

| Weakness | Severity | Reframe under your constraints |
| --- | --- | --- |
| Pillars/score are not computed from real logged data | **High** | This is the #1 thing to fix. It's a *deterministic compute* job — cheap, no LLM, fully on-strategy. |
| No endurance data without wearables | Medium | Sequence the beachhead to manual-native disciplines (strength/functional/hybrid/general); offer file import as a bridge; be honest in marketing. |
| "AI" is template copy | Low (given constraint) | Rebrand as "evidence engine" / "decision rules" — *more* trustworthy than a hallucination-prone LLM. |

**Bottom line:** Metron's bottleneck is not features — it's that the analytics brain (priority scoring + pillar computation) is demo data. Make that brain real and deterministic, and the product delivers on its entire promise *without spending a cent on AI or APIs.*

---

## Part III — The winning strategy (decisions, with options)

Each "Bet" below is a strategic decision. For each: the **options**, **pros/cons**, and a **recommendation** consistent with your three constraints.

### Bet 1 — Focus IS the moat: do less, better

The category's failure mode is bloat (nutrition + sleep + wearables + marketing funnels + add-ons). Your constraints push the opposite way. The question is how loudly to *own* that.

| Option | Pros | Cons |
| --- | --- | --- |
| **A. Loudly own focus** ("the coach decision engine — not another all-in-one") *(Recommended)* | Crisp positioning; credible given no add-on tax; easier to build/maintain solo; aligns with calm brand | Loses buyers shopping for "everything in one app"; must say no to tempting features |
| **B. Quiet focus** (build narrow, market broad) | Keeps more prospects in the funnel | Over-promises; churn when buyers discover no nutrition/wearables; erodes trust |
| **C. Hedge** (narrow now, signal "coming soon" for nutrition/wearables) | Soft-lands future expansion | Roadmap debt; "coming soon" fatigue; contradicts the focus story |

**Recommendation: A.** Make the *deliberate exclusions* a headline. "We don't do nutrition, sleep wearables, or AI gimmicks — we do the one thing those tools bury: tell you who needs you and why." This is differentiated, honest, and matches what you can actually ship solo.

> **Action implication:** the `app/coach/settings/integrations` "Under Construction" page should be replaced with a confident *positioning* statement ("Metron is manual-first by design — here's why"), not a 🚧 sign that reads as unfinished. See [T-12](#part-iv--the-build-roadmap-solo-founder--agents).

### Bet 2 — Defend the multi-discipline taxonomy

It's the structural wedge but it's copyable (Risk R8 in your docs). How do we make copying expensive?

| Option | Pros | Cons |
| --- | --- | --- |
| **A. Deepen per-discipline analytics + vocabulary so the *depth* is the moat, not the label** *(Recommended)* | Hard to copy a year of discipline-specific metric tuning; compounds; directly serves coaches | Slower; requires sport-science rigor per discipline |
| **B. Add more disciplines (swimming, triathlon, climbing) for breadth** | Marketing surface; "8th is just seed data" per your docs | Breadth without depth is exactly the incumbent trap; thin value per discipline |
| **C. Brand/community moat** (own "the hybrid coach" identity via content) | Cheap; compounds; defensible via relationship not code | Slow; doesn't help product depth directly |

**Recommendation: A primary, C secondary.** Go *deep* on the 4–5 manual-native disciplines first (strength, functional, HYROX, team, general), make the per-pillar drilldowns genuinely sport-literate, and let content (Bet 9) own the hybrid-coach identity. Defer new disciplines (B) until depth is proven — adding swimming when running is still thin is the incumbent mistake.

### Bet 3 — Intelligence without the "AI tax"

Competitors ship LLM workout builders. You've (correctly, for cost) chosen *not* to. The question: what intelligence do we ship, and how do we talk about it?

| Option | Pros | Cons |
| --- | --- | --- |
| **A. Deterministic "evidence engine"** — compute pillars + priority score from rules/formulas already specified in `docs/v1/08`; zero LLM *(Recommended now)* | $0 marginal cost; deterministic = auditable = trustworthy; no hallucination risk; you can ship it solo; aligns with "evidence-led" brand | Less "wow" in a demo; copy is templated not generative; can feel rigid |
| **B. Thin LLM polish layer** — keep rules for the numbers, use a *small/cheap* model only to phrase the brief in natural language, behind a feature flag, cached aggressively | Natural-language warmth; still cheap if gated + cached (~fractions of a cent) | Adds a dependency + cost + a safety surface; against the spirit of "limit AI" |
| **C. Full LLM decision briefs** (the original `docs/v1/13` vision) | Most impressive; matches incumbent AI marketing | Cost/complexity you explicitly ruled out; hallucination + safety burden |

**Recommendation: A now, B as an optional later flag (off by default).** The deterministic evidence engine is the single highest-ROI build (it makes pillars + priority queue *real*) and it costs nothing to run. Market it honestly as a **"transparent evidence engine"** — and turn the absence of a black-box LLM into a *trust* selling point: *"Every flag shows its formula and its source. No black box deciding things about your athletes."* That is a genuinely differentiated stance in a market racing to bolt on opaque AI.

> Naming guidance: stop calling templated output "AI decision brief." Call it **"Decision Brief"** (evidence-derived) or **"Coach Brief."** Reserve the word "AI" for if/when you ship Option B.

### Bet 4 — The Metron Score, done so it motivates instead of shames

You chose to embrace the client-facing gamified score. Good — it's already in `signature.tsx` and on `app/c/page.tsx`. But the current `grade()` labels any score <55 **"LOW" in risk-red**. That directly collides with your own calm/no-shaming principle and the "guilt machine" risk (R9). The decision is *how* to do client-facing scoring well.

| Option | Pros | Cons |
| --- | --- | --- |
| **A. Progress-framed score** — client sees *their own trend & momentum* ("+6 this month", streaks, personal bests), never an absolute "LOW" judgement *(Recommended)* | Motivating, self-referential, dopamine without shame; matches sport-psych best practice; keeps calm brand | Less directly comparable; needs trend data (depends on Bet 3 engine) |
| **B. Absolute graded score for clients** (current `grade()`: PEAK/STRONG/MODERATE/LOW) | Simple; punchy; familiar gamification | "LOW" in red is demotivating for the 55-y-o beginner persona (Dean); contradicts calm wedge; R9 guilt-machine |
| **C. Coach-only absolute score + client-only progress score** (two lenses on same data) | Coach gets blunt triage signal; client gets encouragement; best of both | More UI surface; must keep the two consistent so a client never feels misled |

**Recommendation: C — but if you want one path, A.** Keep the blunt absolute score and grade labels **coach-side** (it's a triage tool there). On the **client** side, reframe the same number as *momentum/progress* and **remove the red "LOW"** treatment — replace the bottom band with neutral, forward-looking language ("Building" not "LOW"; grey/blue not red). Concretely, `grade()` in `components/signature.tsx` should take an `audience` parameter, or the client surfaces should use a separate `clientGrade()` that never returns a risk tone. This is a small, high-leverage change. See [T-05](#part-iv--the-build-roadmap-solo-founder--agents).

> Sport-science note: self-referential goals (beat your own trend) sustain intrinsic motivation far better than normative grading, especially for general-fitness/midlife clients. The gamification can stay — point it at the athlete's *own* trajectory.

### Bet 5 — Data input without wearables

No APIs. So data comes from (a) coach programming, (b) client workout logging, (c) check-ins — all already in the schema. The endurance disciplines suffer most. The decision: how to make manual input fast enough that the analytics engine has fuel.

| Option | Pros | Cons |
| --- | --- | --- |
| **A. Make logging frictionless + manual-native disciplines first** — perfect the workout logger, "last time" hints, quick-entry; sequence GTM to strength/functional/HYROX/team/general *(Recommended)* | No API cost; plays to disciplines where manual entry is already the norm; honest | Endurance (running/cycling) value stays thin; cedes that ring to Everfit short-term |
| **B. Add file/CSV import** (upload a Strava/Garmin *export file* — a file, not a live API) | Bridges endurance without API integrations or recurring cost; respects your constraint (no API) | Build cost; clients must export manually; messy data parsing; modest payoff |
| **C. Promise nothing for endurance; position as strength/hybrid-first** | Simplest; fully honest | Narrows TAM; weakens the "multi-discipline" headline |

**Recommendation: A now, B later if endurance demand is proven.** Double down on logging UX and target the manual-native disciplines as the beachhead. Keep "running/cycling" in the taxonomy (it's free and supports the hybrid story) but don't *market* deep endurance analytics you can't fuel without devices. CSV import (B) is a clean, no-API bridge to revisit once you have paying endurance coaches asking.

> Honesty guardrail: the marketing site should not show a rich auto-synced running mileage chart we can't populate. Show what manual + check-in data genuinely produces.

### Bet 6 — Pricing against an industry of hidden fees

The category's real bills run 40–60% over sticker [[AssistantCoach]](#references). Your transparent 3-tier model ($29/$79/$249) is a wedge — but the Pro tier's value (AI briefs, exports) shifts now that AI is deterministic and there are no premium API integrations.

| Option | Pros | Cons |
| --- | --- | --- |
| **A. Keep 3 tiers; re-base Pro value on *depth & volume*, not "AI"** — Pro = higher client cap + full analytics drilldowns + PDF reports + priority scoring weights; Starter = core loop + basic score *(Recommended)* | Honest; AI-cost-free; "no add-on tax" is credible; clear upgrade reason (you grew → you need depth + capacity) | Must find a Pro hook that isn't "AI" — depth/volume/reports do that |
| **B. Flat single price, unlimited clients** (My PT Hub style) | Dead-simple; "no tax" taken to the extreme; easy to message | Leaves money from high-volume coaches; no expansion revenue; caps LTV |
| **C. Usage/per-client metering** | Aligns price to value | Punishes the 10–15 client beachhead; the exact cliff coaches hate about TrueCoach |

**Recommendation: A.** Keep tiers, but make the **"no add-on tax, no payment %"** promise a headline (TrueCoach charges +5% on payments [[TrueCoach]](#references); Everfit/Trainerize stack add-ons). Gate Pro on **analytics depth + client capacity + PDF/exports**, not on a now-commoditised "AI" label. Keep the founding-coach $9 lifetime offer as a launch lever (it's a strong early-MRR + testimonial play).

### Bet 7 — Onboarding & migration (the quiet retention killer)

Risk R6 is real: a coach with 30 clients on TrueCoach won't re-enter everything. No APIs means no auto-import from incumbents. The decision:

| Option | Pros | Cons |
| --- | --- | --- |
| **A. "Concierge migration" for first N coaches + CSV roster import** *(Recommended)* | Removes the #1 switching barrier; high-touch builds loyalty + testimonials; CSV needs no third-party API | Founder time per coach (doesn't scale past early cohort); CSV mapping work |
| **B. Self-serve CSV import only** | Scales; no founder time | Coaches still must export/clean data; higher early churn |
| **C. Do nothing; bet on new coaches without legacy rosters** | Zero build | Shrinks the addressable beachhead to greenfield coaches only |

**Recommendation: A.** Concierge migration for the first ~50–100 coaches (it doubles as deep user research) plus a CSV roster importer the agents can build. This is a classic do-things-that-don't-scale early move and directly attacks the retention cliff.

### Bet 8 — Scientific credibility posture (ACWR & friends)

Metron's brand is "evidence-led." But ACWR — central to the Load pillar — is scientifically contested: a 2025 systematic review/meta-analysis and multiple papers find it does **not** reliably predict injury [[PubMed]](#references)[[GPI]](#references). Your `docs/v1/08` already flags this honestly. The decision is how to handle contested metrics in-product.

| Option | Pros | Cons |
| --- | --- | --- |
| **A. Transparency-as-feature** — show the formula, the source, the confidence, and the *caveat* in-line; frame ACWR as a "ramp-rate sanity check," not an injury predictor *(Recommended)* | Turns a liability into trust; matches evidence-led brand; defensible to sport-science-literate coaches; you already specced it | Slightly more UI copy; admits uncertainty (which sophisticated buyers respect) |
| **B. Drop ACWR; use only defensible load metrics** (weekly ramp %, monotony with caveats) | Avoids the controversy entirely | Loses a familiar coach-facing number; rebuild needed |
| **C. Keep ACWR, stay quiet on the controversy** | Easy; familiar | A knowledgeable coach who catches the overclaim torches your "evidence-led" credibility — the worst outcome for the brand |

**Recommendation: A.** Lean *into* the honesty. A "why we show this / how to read it / what it can't tell you" micro-disclosure on contested metrics is exactly what an evidence-led product should do, and it's a moat against louder competitors who present numbers as gospel. This is mostly copy + a small info-affordance, not heavy engineering.

### Bet 9 — GTM wedge & sequencing

Your `docs/v1/16` GTM (content engine, concentric rings) is sound. The only adjustment from this analysis:

| Option | Pros | Cons |
| --- | --- | --- |
| **A. Beachhead = strength + hybrid/HYROX coaches** (manual-native, ride the HYROX wave) *(Recommended)* | Manual entry is native there; HYROX is exploding [[BusinessWire]](#references); plays to your strengths and constraints | Smaller than "all coaches" |
| **B. Beachhead = endurance coaches** | Big underserved analytics need | Needs wearables you've ruled out; poor fit with constraints |
| **C. Broad "all coaches" launch** | Max funnel | Diluted message; can't deliver depth everywhere solo |

**Recommendation: A.** Lead with strength + the HYROX/hybrid coach — it's where manual data is native, the trend is hottest, and the multi-discipline story is most viscerally true ("one athlete who runs *and* lifts *and* does stations — one app"). Endurance-only is a later ring, gated on demand and possibly CSV import.

---

## Part IV — The build roadmap (solo founder + agents)

**Operating model:** you direct AI coding agents. So the roadmap is sequenced by (1) leverage, (2) independence (tasks an agent can do start-to-finish against clear acceptance criteria), and (3) the three constraints (no LLM spend, no APIs, no nutrition/sleep). Each item is an **agent task packet**: objective, real files, acceptance criteria, references, effort.

Effort scale (calibrated for agent-assisted solo work): **S** ≈ ½–1 day, **M** ≈ 2–4 days, **L** ≈ 1–2 weeks.

### Phase 0 — Make the brain real (the unlock) · ~2–3 weeks

> Everything else compounds off this. It is all deterministic compute — **zero AI cost, zero APIs.**

**T-01 · Deterministic pillar computation engine** — **L** · *highest leverage*
- **Objective:** Replace seeded `Pillar.value` strings with values computed from logged `WorkoutLog` + `Checkin` data, using the formulas already specified in `docs/v1/08_SIX_PILLARS_ANALYTICS.md` (e1RM Epley/Brzycki, performance slope, ACWR, weekly ramp %, monotony, sRPE load, wellbeing avg).
- **Files:** new `lib/analytics/compute/` (one module per metric); wire into `lib/analytics/loaders.ts`; the existing `lib/analytics/pillar-configs.ts` already defines per-pillar config to read from.
- **Acceptance:** for any client with ≥14 days of logs, each of the 6 pillars shows a computed value + tone + source caption; below `minDataPoints` shows "Not enough data" (muted); PARTIAL confidence prefixes "~". No hard-coded demo values remain in the pillar path.
- **Constraint check:** pure functions, no external calls. ✅
- **Ref:** `docs/v1/08`.

**T-02 · Priority queue scoring (deterministic)** — **M**
- **Objective:** Make the Home priority queue computed, not hand-curated. Implement the weighted score from `docs/v1/13_AI_LAYER.md` (load risk + recovery delta + pain flag + review-due + adherence delta), normalised 0–10, with severity bands.
- **Files:** `lib/analytics/priority.ts` (new); consume in `app/coach/page.tsx`; persist to existing `Priority` model.
- **Acceptance:** queue orders clients by computed score; each card shows a one-sentence "why" derived from the dominant component; weights live in a constant now, coach-tunable later.
- **Constraint check:** rules only, no LLM. ✅

**T-03 · "Decision Brief" rename + evidence framing** — **S**
- **Objective:** Stop implying generative AI. Rename UI/strings from "AI decision brief" to "Decision Brief" (evidence-derived); ensure `lib/analytics/insights.ts` output reads as evidence summary, and surface the formula/source/caveat affordance (Bet 8).
- **Files:** strings in `app/coach/clients/[id]/page.tsx`, `components/pillar-drilldown.tsx`, `lib/analytics/insights.ts`; `docs/v1/13_AI_LAYER.md` (update status to reflect deterministic approach).
- **Acceptance:** no user-facing copy claims an LLM; each contested metric (ACWR) shows a "how to read this" disclosure.

### Phase 1 — Sharpen the wedge & the brand · ~2–3 weeks

**T-04 · Per-discipline drilldown depth** — **L**
- **Objective:** Fill out genuinely sport-literate drilldowns for the manual-native disciplines (strength, functional, HYROX, team, general) using the existing generic `[pillarKey]` route + `pillar-configs.ts`. Each pillar: Trend/Sessions/Compare/Insights tabs already scaffolded in `components/pillar-drilldown.tsx`.
- **Files:** `lib/analytics/pillar-configs.ts`, `lib/analytics/drilldown-loader.ts`, `components/interactive-trend-chart.tsx`.
- **Acceptance:** every (manual-native discipline × pillar) cell returns 200 with a computed chart + conclusion + source; running/cycling show honest "manual-entry" states, not fake auto-synced data.
- **Ref:** `PILLAR_DRILLDOWN_PLAN.md` (architecture already designed).

**T-05 · Client-side score reframe (motivate, don't shame)** — **S** · *Bet 4*
- **Objective:** Make the client-facing Metron Score progress-framed; remove red "LOW" on client surfaces.
- **Files:** `components/signature.tsx` — add `audience` param to `grade()` (or add `clientGrade()` that never returns `risk`); update `app/c/page.tsx` and `app/c/progress/*` to use it; client bottom band reads "Building"/neutral, coach keeps blunt grade.
- **Acceptance:** no client surface renders a risk-red grade or the word "LOW"; coach surfaces unchanged; client score still animates/gamifies but references the client's own trend.

**T-06 · Reframe the Integrations page as positioning, not 🚧** — **S** · *Bet 1*
- **Objective:** Replace the "Under Construction" blur in `app/coach/settings/integrations/page.tsx` with a confident "manual-first by design" statement (+ optional waitlist capture for future CSV import).
- **Acceptance:** page reads as a deliberate choice, not an unfinished feature.

**T-07 · "No add-on tax" pricing page + billing copy** — **S** · *Bet 6*
- **Objective:** Surface the transparent-pricing wedge in `app/coach/settings/billing` and (later) marketing: no payment %, no per-feature add-ons, cancel in 2 clicks.
- **Files:** `app/coach/settings/billing`, `lib/billing.ts`, `Plan` seed.
- **Acceptance:** Pro value framed as depth + capacity + reports (not "AI"); all fees visible; no dark patterns.

### Phase 2 — Close the loop & reduce switching cost · ~2–4 weeks

**T-08 · Program builder edit + assign loop** — **L**
- **Objective:** Finish the program builder edit dialogs + assignment flow (currently shells per `OVERVIEW.md`), so a coach can actually author → assign → client logs → analytics updates. This closes the core loop end-to-end.
- **Files:** `app/coach/programs/[id]`, `app/coach/programs/[id]/assign`, `ProgramWeek/ProgramBlock/ProgramExercise/ClientProgramAssignment` models.
- **Acceptance:** assigned program appears in `app/c/workout`; logging it feeds T-01's engine.

**T-09 · CSV roster import (concierge bridge)** — **M** · *Bet 7*
- **Objective:** Let a coach (or you, concierge) bulk-import a client roster from a CSV. No third-party API — a file upload only.
- **Files:** new `/api/clients/import`, a mapping UI under `app/coach/clients`.
- **Acceptance:** a well-formed CSV creates clients with discipline + basic profile; errors reported per-row; idempotent.
- **Constraint check:** file upload, no external API. ✅

**T-10 · Coach-tunable priority weights** — **M**
- **Objective:** Let coaches adjust the T-02 weights ("I care less about pain notes, more about adherence").
- **Files:** `lib/analytics/priority.ts`, a settings surface; persist per-coach.
- **Acceptance:** changing a weight re-orders the queue deterministically.

### Phase 3 — Polish, trust & scale-readiness · ongoing

**T-11 · Auth.js / real sessions hardening** — **M** (if not already production-grade) · **T-12 · Postgres deploy** — **S** (swap Prisma datasource) · **T-13 · GDPR export/delete polish** — **S** (routes exist) · **T-14 · PDF report generation** — **M** (reports routes + print views exist) · **T-15 · Eval harness for the deterministic engine** — **M** (golden-file tests: known logs → expected pillar values, so the engine never silently drifts).

> **Deferred deliberately (do NOT build this cycle):** any LLM wiring, any wearable/API integration, nutrition module, objective sleep tracking, marketplace, white-label, native iOS. Each is parked with a one-line rationale in the risk register so the "no" is intentional and revisitable.

### Sequencing summary

```
Phase 0  T-01 pillar engine → T-02 priority scoring → T-03 rename/evidence framing   [the unlock]
Phase 1  T-04 drilldown depth · T-05 client score reframe · T-06 integrations reframe · T-07 pricing
Phase 2  T-08 program loop · T-09 CSV import · T-10 tunable weights
Phase 3  T-11..15 auth/postgres/gdpr/pdf/eval-harness
```

**Why this order:** T-01/T-02 make every existing screen *true* (today they show demo data) — that's the difference between a convincing demo and a product. Everything in Phase 1+ is only valuable once the brain is real. None of it touches AI spend, third-party APIs, nutrition, or sleep.

---

## Part V — Metrics, risks & how we'll know we're winning

### 5.1 North-star & guardrail metrics

| Layer | Metric | Why it's the right one |
| --- | --- | --- |
| **North star** | Weekly **decisions actioned** per coach (priority items resolved) | Measures the core job-to-be-done, not vanity engagement |
| Activation | % of new coaches who get ≥1 client logging within 7 days | Proves the loop closed |
| Value | Coach self-reported Monday-review time saved | The pitch is "2 hours → 20 minutes" |
| Trust | % of contested-metric views that open the "how to read this" disclosure | Proves the evidence-led brand is felt |
| Retention | 6-month net revenue retention (target ~105%, per your GTM) | The real SaaS scoreboard |
| Cost discipline | $ AI + API spend per coach | Target **$0** this cycle — a feature, not a footnote |

### 5.2 Updated risk register (delta from your `docs/v1/19`)

| Risk | Status under new strategy |
| --- | --- |
| R1 metric ingest | **De-scoped intentionally** — manual-first; endurance ring deferred. Honest marketing required. |
| R2 AI cost/quality | **Largely neutralised** — deterministic engine, $0 LLM. New micro-risk: templated copy feels rigid → mitigate with good copywriting + optional LLM flag later. |
| R8 differentiation longevity | Addressed via Bet 2A (depth) + Bet 8 (trust) + Bet 1 (focus). The copyable thing (taxonomy label) is no longer the whole moat. |
| R9 guilt machine | Addressed by Bet 4 (client score reframed to progress, no red "LOW") + snooze/dismiss. |
| **NEW R11 — focus perceived as "missing features"** | Buyers comparing checklists may mark Metron down for no nutrition/wearables. Mitigate with Bet 1A positioning + ICP targeting (coaches who *want* calm focus). |
| **NEW R12 — demo-data → real-data quality gap** | When T-01 goes live, real rosters with sparse logs will show many "Not enough data" states. Mitigate with strong empty/partial states + onboarding that seeds enough history. |

### 5.3 The 90-day "are we winning?" checkpoint

By the end of Phase 0–1, you should be able to demo, on a *real* (not seeded) roster:
1. A coach logs in Monday → sees a **computed** priority queue ranking real clients by real load/recovery/adherence signals.
2. Clicking a flagged client → a **computed** pillar set in that client's discipline vocabulary, each with formula + source + (where relevant) honest caveat.
3. The client opens their portal → a **motivating, progress-framed** score, gentle language, no red grades.
4. Total third-party/AI cost to run all of the above: **$0.**

If you can show that, you are demonstrably ahead of every incumbent on the one job they all skip — *turning data into a ranked list of decisions* — while spending nothing on the things they spend the most on.

---

## References

1. **[FMI]** Future Market Insights — *Personal Fitness Training Software Market (2025–2035)*: ~$13.8B (2025) → ~$43B (2035), ~12% CAGR; 72% hybrid preference. https://www.futuremarketinsights.com/reports/personal-fitness-training-software-market
2. **[BusinessWire]** *Wodify and HYROX Team Up…* (2026) — HYROX 15,000+ affiliates, fastest-growing format. https://www.businesswire.com/news/home/20260407116294/en/Wodify-and-HYROX-Team-Up-to-Scale-One-of-the-Fastest-Growing-Fitness-Formats-in-the-World
3. **[TrueCoach]** TrueCoach pricing (2025/26): Starter $25.99 → Standard $63.99 → Pro $128.99, +5% payment processing fee. https://truecoach.co/pricing/
4. **[AssistantCoach]** *Trainerize, TrueCoach, Everfit Hidden Fees (2026)* — real bills 40–60% over sticker. https://assistantcoach.fit/blog/hidden-fees-fitness-coaching-software/
5. **[Trainerize AI]** *AI for Personal Trainers* — AI Workout Builder generates programs from a prompt; %1RM auto-progression. https://www.trainerize.com/blog/ai-for-personal-trainers/
6. **[Trainerize cmp]** *Trainerize vs TrueCoach vs Everfit (2026)* — feature comparison incl. TrueCoach 1,200+ videos, fastest manual entry. https://www.trainerize.com/blog/trainerize-vs-truecoach-vs-everfit-online-coaches/
7. **[Everfit cmp]** *ABC Trainerize vs Everfit (2026)* — Everfit AI builder, nutrition, Autoflow (+$29/mo), wearable sync. https://www.getapp.com/recreation-wellness-software/a/trainerize/compare/everfit/ ; new features: https://blog.everfit.io/march-2026-everfit-new-features
8. **[PubMed]** *ACWR for predicting sports injury risk: a systematic review and meta-analysis* (2025) — predictive validity questioned. https://pubmed.ncbi.nlm.nih.gov/41029871/
9. **[GPI]** *Has the Acute:Chronic Workload Ratio Been Debunked?* — overview of the critique. https://www.globalperformanceinsights.com/post/has-the-acute-chronic-workload-ratio-been-debunked

**Internal sources (code-verified 2026-06-04):** `OVERVIEW.md`, `PILLAR_DRILLDOWN_PLAN.md`, `docs/v1/01,02,08,13,15,16,18,19`, `prisma/schema.prisma`, `components/signature.tsx`, `lib/analytics/insights.ts`, `app/coach/settings/integrations/page.tsx`, `app/c/page.tsx`.
```
