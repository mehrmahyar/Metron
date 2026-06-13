# 19 — Risks and open questions

Status: Authoritative.

→ Previous: [18 — Roadmap](./18_ROADMAP.md) · Next: [20 — Glossary](./20_GLOSSARY.md)

The honest list. Each risk gets impact (H/M/L), likelihood (H/M/L), the
current mitigation, and the open question we still need to answer.

---

### R1 — Per-discipline metric ingest

| | |
| --- | --- |
| Impact | H |
| Likelihood | H |
| Current mitigation | Manual entry by coach + client check-ins |
| Open question | When do we ship Garmin / Whoop / Strava / Apple Health connectors, and which discipline first? |

The discipline taxonomy is only as valuable as the data feeding it. For
runners we need weekly mileage from Strava; for cyclists FTP + TSS from
TrainingPeaks or Garmin; for team-sport athletes GPS load from Catapult /
StatSports. Without integrations the pillars stay manual and the
analytics value decays.

The hedge is that strength coaches are happy entering data manually (it's
how they already work). So the MVP can land on strength + general fitness
without integrations, but expansion to ring 2 (endurance-only) needs at
minimum Strava and Garmin.

**Decision needed before**: month 6 of the roadmap.

---

### R2 — AI prompt quality and cost drift

| | |
| --- | --- |
| Impact | H |
| Likelihood | M |
| Current mitigation | Prompt versioning + eval suite + per-coach cost caps |
| Open question | What's our floor for "acceptable" decision-brief quality, and how do we measure it? |

A bad decision brief erodes trust faster than a missing feature. The eval
suite ([13 — AI layer](./13_AI_LAYER.md)) sets a 4.2/5 floor on a held-out
benchmark; we still need real coach feedback in the loop.

Cost: at scale, even a $0.50/coach/month LLM line scales to $5,000/mo at
10,000 coaches — manageable but worth attention. Model swaps (smaller /
cheaper for non-critical surfaces) are the lever.

---

### R3 — Marketplace dynamics in multi-coach orgs

| | |
| --- | --- |
| Impact | M |
| Likelihood | M |
| Current mitigation | Studio tier is opt-in, not the default |
| Open question | How do we keep coach-client ownership clean when coaches leave a studio? |

When a coach leaves an organisation, their clients should be able to
choose: stay with the studio, follow the coach, export and go elsewhere.
Getting this wrong feels like data lock-in — and a single high-profile
bad story would compound.

Lean toward an opt-out flow that defaults to "client decides" with a
14-day window. Needs a careful design pass before Studio ships.

---

### R4 — GDPR and health-data posture

| | |
| --- | --- |
| Impact | H |
| Likelihood | L |
| Current mitigation | Data residency in EU on enterprise; DPA on request |
| Open question | Do we pursue ISO 27001 / SOC 2 before Studio launch? |

Health-adjacent data (check-in pain notes, body composition, training
load) raises the bar. GDPR is necessary table stakes (export +
deletion + consent records). SOC 2 unblocks enterprise gym chains; ISO
27001 unblocks European federations.

Cost of certification (~$30k–50k for SOC 2 Type 2) is meaningful but not
prohibitive. Decision: probably right after we hit 1,000 paying coaches.

---

### R5 — PWA vs native iOS for the client portal

| | |
| --- | --- |
| Impact | M |
| Likelihood | H |
| Current mitigation | PWA-first; web push for notifications |
| Open question | How much of the client-portal experience requires native APIs (HealthKit, background sync, lock-screen widgets)? |

The strongest client-portal experience needs Apple Health (workout
sessions) and HealthKit writes (PRs back into the user's health record).
The PWA gets us 80% of the way; the last 20% needs a native shell.

Capacitor is the pragmatic middle ground — most of the app is web, the
native bridge handles HealthKit + push + biometrics.

---

### R6 — Demo-data → production-data migration

| | |
| --- | --- |
| Impact | M |
| Likelihood | M |
| Current mitigation | `prisma/seed.ts` is idempotent; production seed will differ |
| Open question | How do we onboard a coach's existing roster from TrueCoach / Trainerize without forcing manual re-entry? |

If a coach has 30 clients on TrueCoach and we ask them to re-enter every
program manually, retention drops at the first friction point. CSV import
gets us partway; API integrations with the major incumbents would be
ideal but require their cooperation (unlikely).

A "concierge migration" service (a Metron team member ports the roster
for the first 200 coaches, included in price) is the credible path.

---

### R7 — Single-founder execution risk

| | |
| --- | --- |
| Impact | H |
| Likelihood | M |
| Current mitigation | Modular architecture; docs that any new engineer can ramp on |
| Open question | When do we hire the second engineer? |

The codebase, schema, and docs are all designed to be one-engineer
maintainable through ~v1.0. The Next column of the roadmap (11 person-
weeks) is the threshold — if a single founder hits it solo we should be
in a position to hire from revenue.

---

### R8 — Differentiation longevity

| | |
| --- | --- |
| Impact | M |
| Likelihood | M |
| Current mitigation | Calm + evidence-led narrative + multi-discipline wedge |
| Open question | What stops TrueCoach from shipping "Disciplines" in 6 months? |

The taxonomy can be copied. The defensibility is the **combination** —
the analytics depth + the calm UX + the multi-discipline framing + the
AI loop. None of those individually is hard for an incumbent to fund;
all four at once requires a product culture they don't currently have.

The bet: by the time incumbents notice, we have 5,000+ paying coaches
on a sticky workflow.

---

### R9 — "Coach burnout" feedback loop

| | |
| --- | --- |
| Impact | L |
| Likelihood | M |
| Current mitigation | "Snooze" + "dismiss" actions on every priority |
| Open question | Does the priority queue become a guilt machine when a coach is overwhelmed? |

A coach who can't get through their queue might feel worse, not better.
The mitigations: snooze, dismiss, and explicit "this week I'm not on it"
status. Worth real user research with overloaded coaches.

---

### R10 — Pricing wedge erosion from below

| | |
| --- | --- |
| Impact | M |
| Likelihood | L |
| Current mitigation | Generous Starter cap (15 clients), free 14-day Pro trial |
| Open question | What's our response if a free competitor launches with comparable analytics? |

Unlikely in the near term — the analytics depth is expensive to build.
But possible. The response is product depth (AI loop + integrations +
multi-coach) rather than a price drop.

---

## Things we've explicitly decided NOT to worry about

- **Mobile-web parity with desktop.** Mobile-first is the default; the
  desktop iOS-frame is a delight, not a parity requirement.
- **Internationalisation in v1.** English-only at launch. ICU message
  formats baked in so the swap is mechanical.
- **Offline-first.** Workout logger gets local-storage buffering; rest of
  app requires connectivity.
- **A B2C app.** Coaches are the buyer. Clients access through the coach.

## Where this list lives

This doc gets revisited monthly. New risks added at the top; resolved
risks moved to an Appendix at the bottom (not shown here). Open
questions become Linear tickets with owners.
