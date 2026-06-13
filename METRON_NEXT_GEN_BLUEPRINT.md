# Metron — Next-Gen Blueprint (features · philosophy · revenue · acquisition)

> **Status:** Proposed. Planning only — no code changed by this document.
> **Date:** 2026-06-13
> **What this is:** A companion to [NEXT_LEVEL_PLAN.md](NEXT_LEVEL_PLAN.md) (v2.1, the execution sequence). That plan answers *how we build it well and in what order*. This blueprint answers *what makes Metron the next-gen, best-in-category platform — from the coach, client, and sports-scientist seats — and how it generates revenue in the shortest possible time while making client acquisition easy.* Where the two overlap, the execution plan owns sequencing; this blueprint owns the product story and proposes a small number of explicit amendments to it (§9).
> **How it was produced:** A five-specialist fan-out (growth, coach-advocate, sports-scientist, product-manager, product-designer), each grounded in the code and canon, then critiqued, merged, scored against a rubric (§12), and verified. Every code/canon claim was checked against the repo on the date above.
> **Constraints honored:** deterministic-first (no LLM), no wearables/API sync, no nutrition/objective sleep, no new UI/chart/state libraries, transparent pricing / no add-on tax, no dark patterns, calm brand (client surfaces never shame). Every constraint-touching idea is flagged, never silently assumed.

---

## 0 · The thesis in one page

Five independent specialists converged on the same finding, so it leads:

**Metron already computes the single hardest, most valuable thing in coaching — a ranked list of who needs you and why — and then makes the coach leave the screen to act on it.** The priority card's only button is `Open profile` (`components/priority-item.tsx:59`). You built the brain and stopped one screen short of the verb. The execution plan scatters that screen (the queue→reply loop) across weeks 6–10 and names its richest form (D4) the *first thing to slip*. That is backwards. **The actionable queue is the wedge — the one thing no incumbent has — and it should be pulled out of the slip zone and built as the first feature of Phase C, right after the builder-and-logger spine that supplies the data it ranks.** This is the highest-leverage change in this document (§2).

From that spine, four moves make Metron next-gen *and* fast-to-revenue *and* easy-to-acquire-into — all realistic, all deterministic, all on-constraint:

1. **Philosophy as five hard principles** (§1). "Decisions not dashboards · every number shows its work · one athlete one app · calm is the feature · no add-on tax." Each is a feature and a sentence a coach repeats after one screen. "Best platform ever" scoped honestly = **best in the world at the Monday decision; merely competent at everything else** — the only "best" a solo founder can win and the only one that compounds.
2. **Revenue in week 1, not week 6** (§3). You do not need the billing system to take money. A founding-member *deposit* via a Stripe Payment Link (zero code, zero new dependency, honest and refundable) collects real cash against concierge onboarding the week you open the cohort. First dollar precedes the build.
3. **Acquisition-as-features** (§4). The product becomes its own growth engine in two senses: Metron acquiring coaches, and **coaches acquiring their own athletes through Metron** — a public coach results page, a free athlete assessment that converts to a paid client, a shareable PR card. A tool that visibly grows a coach's business sells itself and stamps your brand on every acquisition. No incumbent owns this.
4. **Credibility that sells** (§5). The same disclosure object that powers the in-app "How to read this" renders as a public **Methods page** and a share card — one source, three surfaces. The honest-science stance ("why we don't use ACWR to predict injury," "our readiness signal cites a systematic review; most wearables' don't") is a ~one-day asset that is simultaneously the moat, the podcast pitch, and the partnership credential.

The discipline that holds it all together: **"best ever" is a quality claim about one job, never a quantity claim about features.** Every proposed addition must sharpen the Monday decision or it doesn't ship (§10).

---

## 1 · The philosophy as a wedge — five principles a coach gets in one screen

Each principle is simultaneously a positioning line, a concrete feature already in the plan, and the specific incumbent it defeats.

| # | Principle (the sentence a coach repeats) | The feature that embodies it | The competitor it beats |
|---|---|---|---|
| **P1** | **Decisions, not dashboards.** The home screen is a ranked list of who needs you and why — never a wall of charts you interpret yourself. | Computed priority queue (`lib/analytics/priority.ts`) **+ the queue→action loop (§2)** + Monday digest ([NEXT_LEVEL_PLAN.md](NEXT_LEVEL_PLAN.md) C2). | TrueCoach (a feed you scroll 60–180 min); Trainerize (a CRM with charts, no triage). |
| **P2** | **Every number shows its work.** No black box — every flag prints its formula, source, confidence, and what it *can't* tell you. | The disclosure system + golden-file harness (plan A4) + the public Methods page (§5). | Everfit/Trainerize AI builders — opaque models making claims with no provenance. The inverse of the market's AI race. |
| **P3** | **One athlete, one app — whatever they train.** The lifter who runs, the runner who lifts, the HYROX athlete doing all of it: one roster, each in their own vocabulary. | 7-discipline taxonomy-as-data + the five flagship per-discipline drilldowns (plan D3) + **unified hybrid load** (§5.2). | All of them — no incumbent has a real multi-discipline data model. The structural moat. |
| **P4** | **Calm is the feature.** Built for Monday morning, not daily-active. No streaks, no badges, no red shame — the empty queue is the goal. | `clientGrade()` never renders risk-red (plan A1) + "earned stillness" empty state + the anti-list (§10). | Hevy/TrainHeroic engagement loops and the category's daily-active obsession. |
| **P5** | **No add-on tax, no data you chase.** Transparent price, no payment %, no nutrition/wearable/sleep modules to buy — and the export door is always open. | Flat tiers, cap-only enforcement (plan §8) + "cancel in 2 clicks" + "export anywhere" (plan C1b) + the honest-pricing calculator (plan §9.3). | TrueCoach (+5% payment fee, pricing cliff); Everfit (real bill 40–60% over sticker). |

**What "best ever" honestly means.** Not most features — every incumbent that chased breadth got *worse* at the coach's Monday job. **Best ever = best in the world at exactly one job (the Monday decision), competent enough at the rest that a coach never has to leave.** Depth-of-decision is hard to copy (a year of per-discipline sport-science tuning); breadth is just engineering hours any funded incumbent can buy. This scoping is the bet — every section below honors it.

*(A sixth candidate, "coach-in-the-loop — AI drafts, coach decides," is deliberately folded into P2 rather than listed separately: it is the implementation discipline that "shows its work" implies, not its own wedge.)*

---

## 2 · The wedge correction — close the queue loop first (the headline amendment)

**The finding (verified in code).** `components/priority-item.tsx` renders each computed priority as a card whose sole action is `<Link href="/coach/clients/${id}">Open profile</Link>` (lines 59–66). The coach is shown *who needs them and why*, then made to navigate away, read, find the inbox, and type from scratch. The plan scatters the fix across C4 (deep-link), C5 (loops), and D4 (Review Mode) — and D4 is explicitly the "first to slip," with §10.5 naming "computed queue + Monday digest" an acceptable fallback.

**Why that's wrong.** A queue you can only *read* is a smarter TrueCoach feed. The verb is the value. The actionable queue is the single feature no competitor has, and it is what makes a coach *switch* (the builder is what they tolerate switching *into*). Sequencing the builder — a thing everyone has — ahead of the actionable queue puts the weakest-differentiated big lift on the critical path ahead of the strongest differentiator.

**The amendment: build the Minimum Lovable Queue Loop as the first feature of Phase C — right after the builder-and-logger spine, and ahead of everything else (money/ritual). Not before the builder.**

The interaction, end to end on one screen:
> Tap a priority card → it expands in place with the evidence (the ACWR chart in its Q→conclusion→source frame, the missed sessions, the client's own check-in words) → a **draft reply** sits in a composer right there, in a saved-reply template the coach recognizes → edit one line → send → the card collapses, logs the decision, and the next slides up.

**The data-supply correction (why "before the builder" is wrong).** The first draft of this amendment said "build it before the program builder." That has a hole both critics caught: the queue ranks `WorkoutLog` + `Checkin` rows, and **a fresh coach has none until a program is assigned (builder) and logged against (logger)** — and a just-migrated roster is held silent by the maturity gate (R27) for ~2 weeks. A loop shipped before the builder would be a beautifully-closed verb with nothing to act on. So the loop's true earliest *useful* slot is **after B1-core (builder) + B5-minimal (logger + the write path)** — which still pulls the verb forward from weeks 8–13 to ~week 6 and makes it **non-slippable**, capturing the real prize without the structural hole.

**Why it's realistic and cheap (once the data exists).** It reuses what exists and needs nothing further from the builder:
- The computed queue already exists (`lib/analytics/priority.ts` — `scoreAllClients` → `toPriorityQueue`, consumed by `app/coach/page.tsx`). *(Note: the name `rankRoster` in CLAUDE.md §5 and the plan is a phantom — the real symbols are `scoreAllClients`/`toPriorityQueue`; the capability is real, the name isn't.)*
- The message composer already exists (`components/message-composer.tsx`, reused in the inbox thread view).
- Saved-reply templates = a small schema add (plan C4's `SavedReply`).
- The decision write-path = `PriorityResolution` (plan C0) — pulled forward, which *also* makes the north-star metric measurable earlier and starts the Decision Ledger (§6) accumulating.
- The expand-in-place is the C4 deep-link pattern, rendered inline instead of cross-route.

**Two dependencies to state honestly** (the first draft undercounted these): (1) writing `PriorityResolution` from the inline action means the loop **cannot ship before the C0 schema batch** — so the A6 founder-decision session must pull that batch forward; (2) `priority.ts` is `server-only`, so the inline expand needs the plan's A4 pure-function extraction or a server round-trip per action. Neither blocks the resequence; both mean "M, reuses existing" is honest only with the C0/A4 coupling named.

**What it unlocks the moment it ships:** the Monday digest (plan C2) becomes worth opening (it links to something you can *act* on); the Decision Ledger starts writing itself; and you have the demo that closes founding deposits (§3). One feature lights up three others.

**Honest effort:** M (not L) — an interaction layer over existing primitives plus the two small schema adds, given the data-supply spine is in place. It does **not** require anything past B1-core/B5-minimal. **Resequence:** Phase A → B0 + B1-core + B5-minimal → **Minimum Lovable Queue Loop (first Phase-C item, non-slippable)** → money/ritual. This is the one substantive reordering this document asks of the execution plan, and the highest-leverage one.

---

## 3 · Revenue in the shortest time — pre-sell before the product

**The core move:** you do not need Stripe Checkout (plan C1, week 6+) to take money. You need a **Stripe Payment Link** (a hosted page created in the dashboard — zero code, zero `stripe` dependency) and a founding offer worth pre-paying for. First cash can land in **week 1**, six weeks before the billing system exists. This is the biggest revenue-speed gap in the execution plan, and closing it is realistic and constraint-clean.

### 3.1 Three honest pre-product revenue instruments

| Instrument | What it is | Why it's honest (not a dark pattern) | When |
|---|---|---|---|
| **Founding deposit** | $99 one-time via Payment Link → credits the founding member's first 12 months at the $9/mo founding rate (year-one cash collected upfront, not dripped). **Unconditional 30-day money-back, and the 10-day "client logging" guarantee clock starts at the migration session, not the deposit** (see the fix below). | A refundable deposit against dated, concierge delivery — it *leads* with the guarantee. The opposite of surprise billing. | Week 1 |
| **Paid concierge onboarding** | $149 one-time "done-for-you migration + analytics setup." Waived for the first ~15 founding coaches (the case-study exchange); **charged** to coaches 16+. | Real founder labor at a fair price; a *service*, not a software add-on tax. Also rate-limits intake (the founder-calendar risk, plan R28) by pricing it. | Week 2+ |
| **Annual-upfront founding cohort** | Once C1 ships, the founding rate is offered annual-only, upfront (2 months free). Every conversion is 12 months of cash. | Standard SaaS annual; the price-lock promise makes it generous. | Week 6+ (C1) |

**Why a deposit beats a free trial for speed:** a trial converts weeks *after* the product is ready; a deposit converts *today* on the pitch and the founder's credibility, and self-selects for coaches who will actually migrate and give a case study. It is consistent with the canon "no free tier / we want commitment" posture, made sharper.

**Two honest caveats the first draft omitted (this is not "fully constraint-clean" — it carries real, manageable risk):**
- **The fulfillment-clock trap (the failure mode that actually bites).** "Refundable if their first client isn't logging within 10 days" *from the deposit* breaks against your own delivery: a client logging needs the coach migrated (concierge, founder-run, capped ~3/week per R28) → a program built (builder must exist) → the client logging (logger must exist), none of which exist in week 1. Sell 10 deposits, migrate 3/week, and coaches 7–10's clocks expire before you reach them — you'd be refunding your *warmest, most evangelical* believers for missing *your own* window. **The fix: the deposit reserves the founding seat + locked price; the 10-day guarantee clock starts the day you sit down for their migration ("we migrate in waves over 3–4 weeks; your guarantee starts at your session").** Honest, removes the throttle-induced refund, turns the wait into scarcity.
- **The prepayment exposures a solo founder must price.** Taking cash for software that doesn't ship for ~6 weeks creates (1) **chargeback risk** — a cluster of "paid, never received" disputes can freeze a young Stripe account and sever *all* revenue; mitigate by leading with concierge value delivered *now* (the migration is a real service rendered) and the unconditional 30-day refund; (2) **distance-selling / consumer-protection rights** (EU/UK give a 14-day cancellation right on prepaid services regardless of your terms; US state UDAP rules apply) — the unconditional 30-day money-back already satisfies these; (3) **deferred-revenue accounting** — $99 × N is a customer *liability* with a refund obligation, not income, until delivered. None is disqualifying; all are why the deposit must be *concierge-backed and unconditionally refundable*, not a bare pre-sale. Added to the risk register as a new row (§9).

### 3.2 The funnel math a solo founder can actually run

Conservative rates for warm, niche, founder-credible outreach into a community you already publish to:
- Targeted DM/email to a *named* TrueCoach/hybrid coach → booked 20-min call: **8–12%.**
- Booked call → founding deposit: **30–40%** (high because it's refundable, you do the migration, the price never repeats).
- So **~30 deposits ≈ 85–100 calls ≈ ~900–1,100 targeted touches.**

**To first $1k of collected cash (target: week 4–5).** At this stage the honest revenue-speed metric is *cash collected*, not MRR. ~10 founding deposits ($99) + 2 paid concierge slots ($149) clears $1k inside a month:
- **Wk 1:** Payment Link live; one founding-deposit landing page (pitch · founding terms · unconditional 30-day money-back · the migration-session guarantee · honest "100 spots" cap · a call booking link); outreach to your 50 warmest names. *Target: 3 deposits.* (The 8–12% call-booking rate below is only realistic for genuinely *warm* names — your owned audience — which is exactly this week-1 pool; it decays toward cold-outreach rates, ~1–3%, beyond it. See the rate-limiter.)*
- **Wk 2:** Newsletter "founding cohort open" issue + the honest-pricing calculator (plan §9.3) as the companion lead magnet. *Target: +4 (7).*
- **Wk 3:** Deliver the first concierge migrations by hand → first "my athlete is logging" screenshots → social proof for wave two. *Target: +3 (10) ≈ $1k crossed.*
- **Wk 4–5:** Sign the HYROX pilot (free, case-study exchange); pipeline builds for the MRR phase.

**Toward $10k MRR — honest base case ~$3–5k by month 4–6; $10k is the aspirational ceiling, not the target.** Be precise about the two buckets, because they're different businesses: (1) **founder-cohort cash** — ~100 coaches locked at $9 = ~$900 MRR, deliberately low-margin (they are the advocate pool and case-study factory), plus the upfront deposit cash; and (2) **Pro-wave MRR** — the remaining climb requires *full-price $79 Pro* coaches acquired *after* the founders: a colder, second cohort buying at ~9× the founding price with case studies only just maturing. Reaching $10k needs ~115 Pro coaches on top of the founders — and a solo founder caps near 30–40 *manual* intakes/month, so it closes **only if the §4 acquisition loops are live and converting** by then. But those loops are themselves unbuilt Phase-C+ work inside the same 13 weeks (a circular dependency), and several must be deferred to protect the moat (§4, §9). **So the defensible target is ~$3–5k MRR by month 4–6 (founder cohort + early Pro converts); $10k is reachable in month ~6–9 once the loops are live.** Calling it "$10k by month 4" would be hopium; the slower number is the one to plan against.

**The honest rate-limiter:** all of this assumes the newsletter is growing. If it isn't, call-booking collapses and the whole funnel slows. **Treat subscriber growth as the leading indicator of revenue** — it moves weeks before MRR does.

### 3.3 The ONE thing for the next 30 days

**Ship the founding-deposit landing page + Stripe Payment Link and start collecting deposits this week.** It is the only item in this entire document that produces real money *before* any of the 13-week build is done; it validates the thesis with cash rather than opinion (a coach who pays $99 against a promise is the truest signal the positioning works); and it makes the rest self-financing (deposits fund the concierge migrations → screenshots → newsletter → the next wave). Constraint-clean on the build axis (no LLM, no wearable, no paid acquisition) and honest-by-design (unconditional 30-day refund, concierge value delivered now, the guarantee clock fix above) — with the prepayment exposures priced rather than waved away (§3.1). **Scope the promise to what ships first** — concierge migration + the queue loop — **not** the program builder, which the execution plan pre-names as most likely to slip (§9): your earliest, warmest members must not be the ones waiting on the slip item. **Success metric: 10 founding deposits ($1k+ collected) by day 30, and ≥80% of migrated coaches with a client logging within 10 days of their migration session** (the truth-test that the product delivers).

---

## 4 · Acquisition-as-features — the product as its own growth engine

"Easy to get clients" has two meanings; both are addressed, and the second is the rarer wedge:
- **(A) Metron acquires coaches** (Metron's MRR).
- **(B) Coaches acquire their own athletes *through* Metron** — a product wedge no incumbent owns, and Metron's best A-loop: a coach who wins an athlete *through* the platform cannot churn (their lead-gen lives on your platform) and stamps your brand on every acquisition.

### 4.1 The loops, ranked by revenue-impact-per-effort

| Rank | Feature | Serves | Effort | Why it compounds |
|---|---|---|---|---|
| 1 | **"Built with Metron" footer** on every shareable artifact (reports, cards, public pages); coach-toggleable, on by default for founding/free | A | S | Every report a coach sends a client is a branded impression to exactly your buyer. Zero marginal cost, runs forever. Already in plan C3 — treat it as the *primary* loop, not an afterthought. |
| 2 | **Public coach results page** Metron hosts (`metron.app/with/[handle]`) — bio, disciplines, an opt-in live results strip, a "request coaching" button | B + A | M | The headline B-wedge *and* an SEO/branded-billboard A-loop. A coach who wins one athlete from it never churns. Spec'd in §4.2. |
| 3 | **Shareable client PR / progress card** (deterministic image; coach's name leads, Metron wordmark quiet) | B + A | M | The athlete posts it → proof-of-coaching to the coach's audience → the coach credits the tool. The single best acquisition object. Un-defer once PR detection survives the golden harness (its own correct gate). |
| 4 | **Free athlete assessment → paid client** (a public, honest training snapshot that converts a follower into a warm coaching request) | B + A | M | A lead-gen machine the coach didn't have to build, hosted and branded by Metron. The "grow your business" wedge made concrete. Spec'd in §4.2. |
| 5 | **Referral: give-a-month / get-a-month** (coach refers coach; both get a free month) | A | S–M | Clean, no dark pattern, sticky product. Needs C1 to grant the credit → Phase C item. |
| 6 | **Public template links** (a coach publishes a program template at a URL; another imports in one click; "built by [coach], imported with Metron") | A + B | M | Content = SEO + social proof; the importing coach enters your funnel; the publisher gets attribution. Reuses the builder + import primitives. |
| 7 | **Client-results wall** (opt-in, anonymized platform-wide proof: "this month on Metron: 1,240 PRs logged") | A | S | A live proof-of-life billboard for the homepage and newsletter; pure first-party data, no pixels. Compounds as the platform grows. |
| 8 | **"Coached by [name]" badge** in the client portal (a quiet, tasteful share affordance in `/c/*`) | B + A | S | Turns every athlete into a low-key billboard for their coach, and the coach's success into a billboard for Metron. Tiny build. |

**Sequencing logic — with the scope honesty the first draft lacked.** The **S-effort always-on loops (#1 footer, #7 results wall, #8 coached-by badge) ship inside the 90 days** — each is ½–1 day, reuses existing data, and runs forever. The **M-effort headline wedges (#2 public page, #4 assessment) are deferred to the 90–180 backlog** (alongside the plan's PR Card, multi-coach, Connect): each is a new public route group + new `Coach` schema + lead write-path, and stacking ~4–8 founder-days onto a Phase C the execution plan says *only fits with five pre-named slips* would displace **D2 (sRPE + adherence quality — the moat)**. They are also acquisition surfaces for a product whose core loop isn't yet proven — a public results page is worthless until coaches have rosters worth showing (a month-4+ condition). They remain the **headline post-launch wedge**; they are not 90-day work for a solo founder still building a billing system and a builder from scratch. #3 (PR card), #5 (referral), #6 (templates) each carry a real dependency and sequence after the core regardless.

### 4.2 The two "grow your coaching business" wedges, spec'd (the headline differentiator)

**Wedge B-1 — Public coach results page (`metron.app/with/[handle]`).** A Metron-hosted, coach-controlled page: identity band (avatar, name, real disciplines from their roster, a "Train with me" CTA the coach sets) → an opt-in, per-element results strip computed deterministically and **aggregate-only** ("Athletes coached: 18 · Sessions logged with me: 1,240 · Avg weekly check-in rate: 78%") → a roster-level OrbitalPillars as the centerpiece → 2–3 coach-curated, client-consented PR cards → a quiet "computed live by Metron" footer.
- *Why it wins (B):* indie coaches' #1 business problem is *getting clients*, and their current answer is a Linktree. A credible, data-backed page whose numbers move because real athletes trained this week is radically more convincing than a curated Instagram — and it's a reason to choose Metron that has nothing to do with builder polish (where you'd lose to TrueCoach).
- *Why it wins (A):* every page is a `metron.app` SEO surface with a "Built with Metron" footer — free branded reach to your exact buyer.
- *Deterministic / honest:* pure COUNT/AVG over existing tables, gated by per-element opt-in flags; **no client names, no individual scores, no cross-coach ranking** (that would violate the "everything stays self-referential" invariant — the page shows *this coach's* numbers, never a rank). A new coach with no roster shows bio + button only; numbers appear with the same "building baseline" honesty as the pillars.
- *Effort:* M. *Needs:* a public route group outside the shell (now clean — see §9 canon note) + modest `Coach` fields (`publicHandle`, `publicBio`, `publicEnabled`, per-stat flags). **90–180 backlog** (see §4.1 scope note) — it earns its place once coaches have rosters worth showing, not before the core loop is proven.

**Wedge B-2 — Free athlete assessment → paid-client conversion (`metron.app/assessment`).** A public, no-login, 3-minute self-assessment a coach links from anywhere: discipline pick → 6–8 honest inputs (recent bests, sessions/week, the same wellbeing sliders the engine uses) → a computed one-page "training snapshot" → "A coach can build a plan around this — [request coaching from [name]]." The lead lands in the coach's inbox with the snapshot attached.
- *Why it wins (B):* a lead-generation machine the coach didn't have to build, hosted and branded by Metron, that converts a cold follower into a warm, pre-qualified, data-carrying coaching request.
- *Why it wins (A):* the prospect experiences Metron's evidence-led calm *before* they're a client; the footer says "Built with Metron."
- *The honesty line that matters:* the snapshot shows **only what the athlete's own inputs support** — a restatement of their goal, their self-reported load, and honest *sourced* general guidance (e.g., the WHO minimum-effective-dose framing). **It must not fabricate a fitness score, a readiness number, or any prediction from a single form** — that would violate "no derived number without a logged measurement in its lineage" and the deterministic rule. The value is the honest reflection + the warm handoff, not a fake AI assessment. Every competitor's "free assessment" is a thinly veiled funnel; Metron's honesty is itself the differentiator.
- *Effort:* M. *Needs:* the same public route group; reuses `lib/analytics/metrics/*`; a lead write-path (exists). **90–180 backlog**, same reasoning as B-1. Strategic guardrail: keep it strictly training-load + subjective-wellbeing (never drift toward nutrition/sleep — rule 5).

**Recommendation (corrected for scope):** B-1 and B-2 are the **headline post-launch wedges**, not 90-day work — defer both to the 90–180 backlog so they never displace the moat (D2). *Inside* the 90 days, the cheap always-on loops carry the acquisition story: the "Built with Metron" footer (§4.1 #1), the coached-by badge (#8), the results wall (#7), and — once PR detection survives the golden harness — the shareable PR card (#3). All deterministic, honest, reusing existing data; none needs an LLM, a wearable, or a heavyweight new dependency. The two public surfaces are *the* reason to keep building after launch — they're how the product becomes self-acquiring — but they require paying coaches with rosters first.

---

## 5 · Credibility that sells — the scientist's seat made into a marketing weapon

**The thesis: the honesty is the product.** Incumbents hide their formulas because their formulas are thin; Metron's defensible move is to publish everything — including the limitations — because a sports-science-literate buyer has never seen a coaching tool do that, and it reads as competence. The trick that makes it cheap: **one expanded disclosure object renders three ways** — the in-app "How to read this," a public Methods page, and a share-card footnote. One source of truth, three surfaces, and the public marketing text is *literally* the in-app text (itself a credibility claim).

### 5.1 The public Methods library (the credibility-as-acquisition asset)

A public, indexable route — `app/methods/[metricKey]` + an index — rendering from an expanded `MetricDisclosure`. Each metric page carries: name · disciplines · the **verbatim formula the code runs** · inputs (what raw data feeds it) · primary source + year · **confidence tier** (well-established / mixed / contested / Metron-exploratory) · what it *can* tell you · **what it cannot** · when we hide it (the data-quality rule made visible) · version history ("Formula updated 2026-06: uncoupled chronic window, Lolli 2017"). The full set maps to the metrics actually computed (e1RM, sRPE, VDOT, minimum-effective-dose, monotony, wellbeing, ACWR, PEI, adherence-quality).

**Scope honesty (corrected):** the *full* nine-page indexed library is **90–180 work, not 90-day.** It is a new public route group + nine metric pages written to public-marketing fidelity (confidence tier, "what it cannot tell you," version history) — net-new writing labor, not a free render. The execution plan's A3 writes only **6 headline disclosures** in Phase A and explicitly leaves the long tail as the sole permitted spillover; the in-app "How to read this" disclosures carry the credibility load until the library is built. **What ships inside the 90 days is exactly one page — the ACWR honest-stance page (§5.3)** — one founder-day, the single highest-leverage marketing asset here. One page is a podcast pitch and a credential; nine pages is a content project that waits.

**What makes a coach screenshot it:** the *"what it cannot tell you"* + confidence-tier pairing on a metric they've been sold dishonestly elsewhere. A CSCS who has spent years explaining that ACWR isn't a crystal ball sees Metron say it *in print* and shares it as "finally."

### 5.2 The four rigorous-AND-sellable features (where rigor and shareability coincide)

| Feature | Why it's rigorous | Why it sells | Plan status |
|---|---|---|---|
| **Adherence quality** (completion · intensity fidelity vs prescribed · volume fidelity · distribution) | Pure within-person description against the coach's own plan — the plan is ground truth, so it makes no inferential claim a scientist could attack. | "Showing up isn't adherence. We measure whether they hit the prescription you wrote." A sentence no other tool can say. | Plan D2 — lead the demo with it. |
| **Unified hybrid load** (sRPE × duration across lifting + conditioning + running, one axis) | sRPE (Foster 2001, Impellizzeri 2004) is the literature's standard device-free load metric — cite it proudly. | The HYROX/hybrid wedge: one load number across modalities, computed from RPE you already log. The feature that names the category. | Plan D2/D3; needs `durationMin`+`sessionRpe`. The moat made visceral. |
| **Within-person readiness** (z-score vs the athlete's own 28-day baseline; a conversation flag, never a prescription) | Saw, Main & Gastin 2016: subjective self-report tracks training response at least as well as wearables. Within-person only; never population-normed. | *"Our readiness signal cites a systematic review. Most wearables' don't."* Flips the wearable industry's biggest claim and turns the no-wearable exclusion into a credibility headline. | Plan §7 backlog — promote the framing; guard the never-auto-prescribe line. |
| **Deload-signal stack** ("3 of 4 signals active — consider a deload": stall + monotony + wellbeing-z-down + RPE creep) | A transparent tally; makes no predictive claim and no prescription. Each signal links to its own Methods page. | Feels like a thinking training partner without ever crossing into AI-generated programming. The "this respects me as a professional" moment. | Plan §7 backlog — ship as a stack, never a verdict. |

### 5.3 The ACWR honest-stance page — the single highest-leverage marketing asset

A ~one-founder-day page, "Why we don't use ACWR to predict injury," that powers the plan's Growth Move #5 (the podcast angle): (1) the claim coaches were sold (Gabbett's 0.8–1.3 "sweet spot" as injury prediction); (2) what the literature now says (the predictive framing is contested — Impellizzeri 2020, Lolli 2019 on mathematical coupling, Windt & Gabbett's own refinements) — **framed as "the field moved from prediction to ramp-rate description," not "ACWR is useless"** (the over-correction is its own overclaim a scientist would catch); (3) what Metron does instead (a ramp-rate sanity check, uncoupled chronic window, never a predictor, the word "sweet-spot" removed from `acwr.ts:67`); (4) the house rule it illustrates (descriptive-not-predictive). It is a credential — a university lecturer can assign it as reading.

### 5.4 The philosophy as five enforceable scientific invariants

These are the moat made legible — each is a product rule the code cannot violate, with its in-product proof:
1. **Transparent** — every metric ships with its disclosure; the rendered-key test fails CI on a missing one.
2. **Deterministic** — every headline reconstructible by hand from the Sessions tab; golden harness + code-canon parity as a CI gate.
3. **Within-person** — every comparison self-referential; no cross-client grading, ever.
4. **Descriptive-not-predictive** — ACWR is a ramp check, readiness a conversation flag, deload a signal stack; the coach decides.
5. **Honest about uncertainty** — a dash, not a guess; no derived number without a logged measurement in its lineage; "pillars waking up" makes the restraint visible.

The one-sentence customer-facing statement (ship it on the Methods index, the pricing page, the podcast intro):
> *"Metron computes every number from the sessions and check-ins you log — no wearables, no estimates dressed as facts. Every metric shows its formula, its source, and what it can't tell you. We compare your athlete to their own history, never a leaderboard. We describe; you decide."*

### 5.5 Partnership-grade credibility (realistic for a solo founder)
The Methods library *is* the partnership asset — a university S&C program or certifying body can't endorse a black box but can endorse a tool whose every formula is published with a citation and a confidence tier. Add a lightweight, published **Validation Notes** doc (golden-harness fixtures with hand-computed expected values from worked examples — *reproducibility, not a clinical trial*) and an educational content angle (the newsletter reframed partly as cited explainers mapping to CSCS exam domains). The honest limit, held firmly: *"every formula is published and reproducible"* (true, defensible) — never *"clinically validated"* (false, and the fastest way to lose a scientist's respect).

### 5.6 The three never-trip wires (what makes a scientist dismiss the product)
A scientist's trust is asymmetric — earned slowly through correct details, lost instantly by one wrong claim. Never trip: (1) **overclaiming prediction** (kill "sweet-spot"; never render a number when `enoughData` is false; the word "predict" appears nowhere near a metric); (2) **presenting an invented metric as established** (PEI badged "Metron exploratory — not externally validated," decomposed into its honest components); (3) **fabricating numbers or mixing units/semantics silently** (the hardcoded body-fat, the absolute pace cutoff, the kg/lb blind spot, the UTC-vs-rolling week drift — all on the plan's Phase A fix list, all load-bearing here). The golden harness is the systemic defense; these are the specific landmines.

---

## 6 · The multi-perspective value table — what each seat gets

The same deterministic engine, three audiences, one coherent product:

| | **The coach gets** | **The client gets** | **The sports scientist respects** |
|---|---|---|---|
| **Core** | The Monday decision done: a ranked queue, acted on in <20 min from one screen (§2). | Today's session, ready, in their own sport's language; a logger that never loses a set. | A within-person, descriptive engine that never overclaims. |
| **The "wow"** | The decision brief on a sample athlete in 60 seconds, before entering a single client (§8). | The post-workout receipt: "top set +2.5 kg over last Tuesday" — the app *noticed* (§7). | The public Methods page: every formula, source, and limitation in print (§5.1). |
| **The retention hook** | The **Decision Ledger** — a dated record of every decision and why, accumulating from week 6 (a record this rich exists nowhere else; §6.1). | Progress that speaks their sport + quiet PR moments + "your coach reviewed your check-in." | The honest-uncertainty discipline — a tool that shows "—" instead of a fabricated number. |
| **The growth loop** | In-90: every report carries a "Built with Metron" footer. Post-launch: a public results page that wins them athletes (§4.2, deferred). | A shareable PR/recap card they're proud to post — which advertises their coach. | The ACWR honest-stance page — a credential worth citing (§5.3). |

### 6.1 The Decision Ledger — promote from byproduct to named feature (scoped honestly)
The plan writes `PriorityResolution` rows (C0) and lists them on the profile (D4) but calls the Ledger "a byproduct, not a feature." It is, in fact, the deepest embodiment of the philosophy: P2 means every decision *already carries its evidence*, so logging the decision-with-evidence is free exhaust of the honest-evidence design — a black-box AI competitor cannot build this even if they wanted to, because their decisions have no legible "why" to record.

**The honest scoping (corrected from the first draft's "zero new build / un-churnable"):**
- The **write path is free** — `PriorityResolution` (C0, pulled forward by the §2 queue loop) starts accumulating a dated decision record from ~week 6 at zero marginal cost. That part is true and clever.
- The **rendered, named "Decision Ledger" ships when D4 ships** — the profile-timeline view is D4, which the execution plan pre-names the *first to slip*. So this is "zero *new* build *if D4 lands*." If D4 slips, the data still compounds silently into the switching story for later. Don't market a shipped retention feature that depends on the most-likely-to-slip item.
- **Outcome attribution is deferred** — the "→ ACWR back to 1.1 by Mar 13" re-measurement half is D4-v2, not in the 90. The week-6 artifact shows *what the coach decided*, not yet *whether it worked*; market it as the former.
- **Retention is through value and an open door, not lock-in.** The first draft called it a switching cost "they'd never export out" — which contradicts P5 (export anywhere, cancel in two clicks). The correct framing, consistent with the plan: coaches stay because the accumulating record is *valuable*, while the export door stays wide open. A record of judgment that exists nowhere else is a reason to stay; it is not a cage.

---

## 7 · Client-side evangelism — clients as the coach's acquisition channel

The plan treats the client portal as "delivery layer." But clients are the cheapest acquisition channel: when Sarah tells her training partner "my coach uses this, it's incredible," that's a free lead for the coach and a brand impression for Metron. Three moments generate that sentence, all already in the plan — sharpen them, don't shame:

1. **The post-workout receipt (highest word-of-mouth).** Finish → a calm full-screen receipt: one discipline-aware hero line ("Top set +2.5 kg over last Tuesday"), three quiet rows (volume + delta, sets, one notable), one sparkline ticking up, one "Done" + an *optional* "Share this session." The moment of maximum satisfaction paired with proof the work counted. No "CRUSHED IT" — the restraint is what makes it look premium and screenshot-worthy. (Plan B5.)
2. **PR moments that speak their sport.** A quiet, sourced underline ("New best — squat e1RM 142.5 kg · previous 140, Mar 14"), once, never on revisit; for a runner, a 5k effort; for HYROX, a station split. The mono "previous 140" caption is the secret weapon — it's *evidence*, on-brand, and a quiet flex that this isn't a vanity generator. One-tap bridge to the shareable card (§4.1 #3), coach's name leading. (Plan C5/§4.6.)
3. **The check-in loop closing.** Submit → "Sent to [Coach]. They'll review before your next session" (honest expectation, no fake SLA); when the coach opens it (their toggle, default off), a quiet "Reviewed" marker appears. "My coach actually reviews my check-ins, and the app shows me" is the line a client says to a friend whose coach ghosts them — word-of-mouth about coaching quality, which is what sells the coach. (Plan C5.)

**The safety note that's also a brand note:** a client who sees a red "LOW" grade, or a readiness number that contradicts what the coach told them, churns *and tells people the app is buggy* — negative word-of-mouth shipping today (`app/c/page.tsx`). Plan A1 (the `clientGrade()` fix + the composite-divergence fix) is correctly the first thing in the plan, and it is load-bearing for every shareable surface here: **a share card is the most public surface we have; a red badge that travels is a brand wound.**

---

## 8 · Signature identity — the recognizable face in every screenshot

Two visual signatures, both cheap (existing primitives + tokens), both reinforcing "evidence over decoration":

1. **OrbitalPillars as the universal brand object.** It already exists (`components/signature.tsx`), is genuinely distinctive (a constellation polygon, not a radar), is discipline-aware, and is the *same shape* whether it's one athlete, a roster aggregate, or an assessment result — which is exactly what makes a signature. The high-leverage sharpen is the **low-data state**: vertices lacking data render muted and pulled to the inner ring with a dashed spoke; the polygon fills in as data arrives ("3 of 6 pillars waking up"). This turns the honest-uncertainty rule into the product's visual story — *a shape that earns its color.* Document three sizes (hero/card/inline) and an optional center readout so it's self-explanatory in a bare screenshot. Reuses tones + `--accent`; one optional new token (`--orbital-spoke-muted`), flagged.
2. **The SourcedValue lockup.** Metron's most-repeated visual isn't a chart — it's a value with its provenance underneath, in mono ("142.5 kg / previous 140 · Mar 14"). Formalize the Q→conclusion→source pattern as a `SourcedValue` primitive (value in tone color · hairline · mono source caption) and use it in the receipt, the share card, the brief, and every drilldown headline so they're visually one family. No new tokens. It's the typographic embodiment of "every number shows its work."

**The 60-second wow (where the signature does conversion work):** post-signup, drop the trial coach onto a *pre-populated* coach home with the read-only sample athlete (plan B7) — alive, not empty. Four beats, ~15 seconds each, captioned, skippable: (0) "Meet your sample athlete · tap the flagged one"; (1) the computed queue, ranked, with a one-line why; (2) tap → evidence expands (the ACWR chart in its Q→conclusion→source frame, the chevron pulsing once to teach the disclosure); (3) **the Decision Brief** — plain-language synthesis + Use this / Edit / Dismiss + a draft reply ready. The closing caption: *"That took Metron 4 seconds. Now imagine it for all 25 of your athletes, every Monday."* The brief on the sample athlete is the single most convincing screen — it does the coach's hardest job, sourced and editable, before they've entered a single client. Sequence it *before* the program-builder wall so the wow buys patience for the builder's learning curve.

---

## 9 · What this changes in the execution plan (v2.1)

This blueprint is compatible with [NEXT_LEVEL_PLAN.md](NEXT_LEVEL_PLAN.md); it adds a revenue/acquisition layer and asks for **one resequence, two small in-90 build items, two zero-build promotions, three explicitly-deferred wedges, and three canon-drift findings.** It does **not** silently add work to the over-subscribed Phase C — every new in-90 item is either zero-build or displaces nothing, and the heavy items are deferred (corrected after critique; the first draft re-bloated Phase C). Pricing and schema changes route through the plan's existing decision register and `canon-curator`.

**The one resequence (highest leverage):**
- **Build the Minimum Lovable Queue Loop (§2) as the first feature of Phase C — after B1-core + B5-minimal supply its data, ahead of the money/ritual items; not before the builder.** Effort M; reuses `priority.ts` (`scoreAllClients`/`toPriorityQueue`) + the composer + `SavedReply` (C4) + `PriorityResolution` (C0, with its schema gate pulled into A6). Removes "read-only queue" from the acceptable-fallback list (§10.5) — the verb is non-negotiable.

**Two small in-90 build items (deterministic, reuse existing data, displace nothing):**
- **Pre-sell layer (Phase 0, this week):** Stripe Payment Link + founding-deposit landing page (§3). No code in the app, no new dependency.
- **ACWR honest-stance page + the S-effort always-on loops** (the "Built with Metron" footer, the coached-by badge, the results wall — §4.1 #1/#7/#8): ~one founder-day each, reuse existing data and the disclosure object.

**Two zero-build promotions (naming + marketing, no engineering):**
- **The Decision Ledger** — write path free from week 6 (C0); the *rendered* feature ships when D4 does; outcome attribution deferred; retain through value + open door, not lock-in (§6.1, corrected).
- **The sample athlete** elevated from onboarding polish to *the* acquisition demo asset — the 60-second wow (§8).

**Three explicitly-deferred wedges (90–180 backlog — the post-launch self-acquisition engine; they must not displace the moat, D2):**
- **Public coach results page (B-1)** and **free athlete assessment (B-2)** — each a new public route group + `Coach` schema + lead path; they earn their place once coaches have rosters worth showing (§4.2).
- **The full nine-page Methods library** — a content project; the in-app disclosures + the one ACWR page carry credibility until then (§5.1).

**Three canon-drift findings (route to `canon-curator`; verified in code today):**
- **PhoneShell → AppShell shipped for the authenticated surfaces.** `app/globals.css:510` ("AppShell — Replaces the iOS PhoneShell"); `components/app-shell.tsx`, `coach-shell.tsx`, `client-shell.tsx` wire `app/coach` and `app/c`. PhoneShell still wraps the four auth/onboarding layouts, so it's a *partial* migration. This means the plan's **decision-register row 13** (which currently recommends "keep PhoneShell + scale clamp") is **stale and contradicted by the code** — the authenticated app already escaped PhoneShell — and CLAUDE.md §6.4 ("Every public route renders inside `<PhoneShell>`") is now false. Resolve row 13 toward AppShell; the public route group for §4 surfaces is then a clean, already-precedented exception. *(The first draft mis-cited this as plan "§10.9," which doesn't exist, and framed it as already-resolved; it is not — it needs the row-13 update.)*
- **`lib/analytics/briefs/` exists but is empty** (no generators) though CLAUDE.md §4 references it as "Decision-brief generators"; the "decision brief" is currently the priority `detail` sentence in `priority.ts`. Either build the directory or correct the canon. *(First draft said "does not exist" — it exists, empty.)*
- **The queue dead-end** (`priority-item.tsx:59`, sole action `Open profile`) — the code reality behind §2.

**One new risk-register row (extends the plan's §11):**
- **R31 — founding-deposit prepayment exposure.** Taking cash ~6 weeks before software ships creates chargeback risk (a dispute cluster can freeze a young Stripe account and sever all revenue), distance-selling/UDAP cancellation rights, and deferred-revenue liability. *Mitigation:* concierge value delivered now (real service rendered), unconditional 30-day money-back, the migration-session guarantee clock (§3.1), scope the promise to concierge + queue loop (not the slip-prone builder), and confirm Stripe account standing before volume. Owner: founder decision + the §3 landing-page copy.

**New marketing/positioning amendments (route via `product-manager` → `canon-curator`):**
- Founding offer restructured to collect year-one cash upfront as a refundable deposit (§3.1) — touches `docs/v1/15`.
- Paid concierge tier ($149 above the first ~15) — touches `docs/v1/15`, doubles as the R28 intake throttle.
- The five principles (§1) as the stated philosophy in `docs/v1/01`; the "hours back" upgrade trigger surfaced at the cap nudge (deterministic, rides on `PriorityResolution`).

---

## 10 · What "next gen" must NOT become (the anti-list, sharpened for this ambition)

"Best ever" is precisely the phrase that invites every trap below. Each has the discipline that stops it:

| Trap | The discipline that holds the line |
|---|---|
| **The AI-gimmick reflex** ("best ever needs LLM workout generation to match Trainerize") | P2 is the *opposite* bet. Generation is table stakes we deliberately refuse; "best ever" here = best-at-decisions-with-provenance. Any LLM call is a hard-stop-and-confirm. |
| **Dashboard sprawl** ("one more chart, one more roster visualization") | The screen-earns-its-place test. The queue already answers "who needs me." Every new screen must name the one question it answers and the one decision it surfaces. (The plan already cut Roster Constellation, command palette, milestone timeline — correctly.) |
| **Breadth creep** ("coaches asked for nutrition/sleep/wearables — best ever has everything") | The anti-list (hard rule 5). These add client friction, measure poorly without devices, and dilute the wedge. "Best at the decision, competent at the rest" is the scope; breadth is the incumbent's losing game. |
| **Gamified shame** ("best ever is sticky — add streaks, badges, a red LOW grade") | P4. `clientGrade()` cannot return risk-red (a permanent CI gate). The empty queue is a win state. Engagement loops are forbidden even when they'd lift a metric. |
| **Velocity over evidence-integrity** ("ship the flashy drilldown now, write the disclosure later") | No metric ships without its disclosure; code-canon parity is a CI gate. An evidence-led product that publishes a number it can't reconstruct has torched its only moat. |
| **Over-flagging** ("more signals = more value") | The queue-maturity gate and PR plausibility band. "Two wrong flags = a cancelled subscription." Restraint in what you flag *is* the feature. |

The meta-rule: every time someone proposes making Metron "more complete," ask — *does it sharpen the Monday decision, or just make the surface bigger?* If the latter, it fails, however good it sounds.

---

## 11 · Success definition (90 days) — is this becoming "best ever"?

All measurable via the plan's existing instrumentation (C0 `PriorityResolution` + `Event` + weekly script + Stripe + founder log) — no new telemetry, no pixels. The four signals that prove the *philosophy* is landing (not just that the software works):

1. **The pitch survives contact.** In office hours (n≥10), can a coach articulate Metron in one sentence unprompted? "It's the Monday queue that shows its work" = the wedge is legible. A feature-list answer = it isn't. (One survey question; the truest "best ever" signal.)
2. **Decisions actioned per coach, trending up** after the week-8–10 baseline (the north star — the JTBD itself becoming a habit).
3. **Trust is felt:** disclosure open-rate > 0 **and** user-reported metric discrepancies = 0. Together they prove P2 isn't marketing — coaches check the work and it holds. One credible "your number is wrong" from a literate coach is the worst case; zero in 90 days is a hard pass.
4. **Retention with the door open:** founding-cohort cancellations = 0, ≥1 inbound from a "Built with Metron" report footer. If they stay while `export-anywhere` makes leaving trivial, it's the archive holding them, not lock-in — the kind of retention that refers.

Plus the revenue-speed signals unique to this blueprint: **10 founding deposits / $1k collected cash by day 30** (§3.3); newsletter subscriber growth (the leading indicator of everything); and ≥1 coach who wins an athlete through a §4 surface (the acquisition flywheel turning).

The "we are NOT winning" tripwires: disclosure open-rate near zero (P2 is a founder fantasy — reconsider the pitch); decisions-actioned flat after baseline (the wedge isn't sticking); any churned founding coach citing "missing nutrition/wearables" (wrong ICP — fix targeting, not product); deposits not selling to your warmest 50 (the positioning doesn't close — learn it for the cost of a landing page, not 13 weeks of build).

---

## 12 · Quality scorecard

Rubric (0–10 per dimension; threshold = every dimension ≥8 **and** total ≥56/70). Scored honestly after the merge and the verification round (§13).

| Dimension | Score | Rationale |
|---|---|---|
| Revenue speed | 8 | Pre-sell deposit still collects cash in week 1, six weeks ahead of the build — but now honest about the prepayment exposures (R31), the migration-session refund clock, and a ~$3–5k base case vs the $10k ceiling. Fast *and* honest about the risk; the verification round docked the original 9 for unflagged legal/financial exposure, now priced. |
| Acquisition ease (both meanings) | 8 | Both A and B addressed; the genuinely-novel B-wedges (public page, assessment) are correctly deferred to 90–180 so they don't displace the moat, with cheap always-on loops carrying the in-90 story. Strong and now realistic. |
| Coach value | 9 | The queue-loop resequence is the verified, highest-leverage coach win (now placed after the data-supply spine, not before the builder); Decision Ledger + 60-second wow are concrete. |
| Client value | 8 | Receipt + PR + check-in loop sharpened into evangelism; client-as-channel is the under-used lever; the A1 red-grade safety dependency is named as load-bearing for shareable surfaces. |
| Scientific credibility / next-gen | 9 | The ACWR stance page + four rigorous-and-sellable metrics + the wearable-irony + the never-trip wires; the full Methods library trimmed to realistic in-90 scope without weakening the story. |
| Philosophical coherence | 9 | Five principles, each → feature → competitor; "best ever" honestly scoped to one job; anti-list defends it; the Ledger claim re-aligned to P5 (value, not lock-in). |
| Realism / doability / fits constraints | 8 | Everything deterministic, reuses existing data; the resequence now has its data-supply hole fixed and its C0/A4 coupling named; scope no longer re-bloats Phase C (heavy items deferred); MRR base case honest; deposit risk register added. The verification round docked the original 8→6 for these gaps; the fixes restore it to a defensible 8. |
| **Total** | **59/70** | Threshold met honestly (every dimension ≥8, total ≥56) — after the verification round's corrections, not before. The first-merge self-score (61) was inflated on Revenue speed and Realism (the two dimensions the brief weights most); this re-score reflects the applied fixes. |

---

## 13 · How this was produced + changelog

**Loop:** analyze/research (philosophy + persona canon, code verification) → spawn five specialists (growth, coach-advocate, sports-scientist, product-manager, product-designer) in parallel → critique + merge into a draft → score → **verify (a fresh-context verifier + revenue-realism red-team + a PM resequence/scope critique)** → apply the corrections → re-score → finalize. The verification round found six material gaps, all applied; this section records them so the reasoning is auditable.

**The convergent finding** (independently surfaced by three of five specialists and verified in code): the priority queue dead-ends; the actionable queue is the wedge and is mis-sequenced. It became §2, the headline amendment.

**The six corrections the verification round forced (and applied):**
1. **Resequence fixed (§2):** "before the program builder" had a data-supply hole — a fresh roster has no logged data to rank. Moved the queue loop to *after* B1-core + B5-minimal (first Phase-C item, non-slippable); named its C0 schema-gate and A4 server-only coupling.
2. **Refund clock + legal exposure (§3):** the 10-day guarantee now starts at the *migration session* (not the deposit), so the concierge throttle can't refund the warmest believers; added unconditional 30-day money-back and the prepayment-exposure risk row (R31, §9). Dropped "fully constraint-clean."
3. **MRR honesty (§3):** $10k-by-month-4 was hopium; base case re-labeled ~$3–5k by month 4–6, $10k at month ~6–9, with the two revenue buckets separated.
4. **Scope un-bloated (§4, §5, §9):** the two public surfaces (B-1, B-2) and the full nine-page Methods library are deferred to 90–180 (they would have displaced the moat, D2, in a Phase C the plan says only fits with five slips). In-90 acquisition = the cheap always-on loops + the one ACWR stance page.
5. **Decision Ledger claim demoted (§6.1):** "zero new build / un-churnable" → write-path free from week 6, *rendered* feature ships when D4 does, outcome attribution deferred, retain through value + open door (re-aligned to P5, not lock-in).
6. **Citation precision (§2, §9):** `rankRoster` is a phantom (real symbols `scoreAllClients`/`toPriorityQueue`); `lib/analytics/briefs/` exists but is empty (not absent); the AppShell decision is plan register **row 13** (not "§10.9") and the plan there still says "keep PhoneShell" — a contradiction to resolve, not a resolved agreement.

**Verified code/canon facts** (2026-06-13): the queue dead-end (`priority-item.tsx:59`); the partial PhoneShell→AppShell migration (`globals.css:510` + three shell components, authenticated routes only); `lib/analytics/briefs/` present-but-empty; the client-side red-grade/composite-divergence defects (plan A1); the message composer (`components/message-composer.tsx`) and `scoreAllClients`/`toPriorityQueue` present (so §2 is M, not L); no `stripe` dependency in `package.json` (so the Payment Link claim holds).

**Relationship to v2.1:** additive and scope-disciplined. One resequence (§2), two small in-90 build items (§3 pre-sell, §4 ACWR page + always-on loops), two zero-build promotions (Decision Ledger, sample athlete), three deferred wedges (B-1, B-2, full Methods library → 90–180), three canon-drift findings, one new risk row (§9). No contradiction of the plan's phase logic, constraints, risk register, or metrics — and, after the scope correction, no silent addition to the over-subscribed Phase C.

**Open founder decisions this raises** (each with a recommendation; route pricing/schema via the plan's decision register + `canon-curator`):
1. Approve the pre-sell layer (Payment Link + deposit page) as Phase 0 — *recommend yes, this week.*
2. Approve the queue-loop resequence (first Phase-C item, after the builder-and-logger spine, non-slippable) — *recommend yes; highest-leverage coach win.*
3. Approve the founding-deposit + paid-concierge restructuring — *recommend yes; route via `product-manager` → `docs/v1/15`.*
4. Approve the public route group + `Coach` public fields for §4 surfaces — *recommend yes; one schema batch, Phase C.*
5. Adopt the five principles as stated philosophy (`docs/v1/01`) — *recommend yes.*

**Appendix — specialist transcripts** live in this planning session; per-discipline detail (full funnel math, the Methods schema, the share-card specs, the 60-second-wow choreography) is summarized faithfully above. This document is self-contained without them.
