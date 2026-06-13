# 16 — Go to market

Status: Proposed.

→ Previous: [15 — Business model](./15_BUSINESS_MODEL.md) · Next: [17 — Engineering standards](./17_ENGINEERING_STANDARDS.md)

## Where the wedge is

The most acute pain belongs to **independent strength and conditioning
coaches with 10–30 clients** who already pay for one of TrueCoach,
Trainerize, or TrainingPeaks. They want stronger analytics, hate the
copy-paste workflow between their delivery tool and Sheets, and feel the
"one-size-fits-strength" framing of every incumbent every time they take
on a non-strength client.

That's our beachhead. From there we expand outward in concentric rings:

```
Ring 0  Independent S&C coaches (beachhead, 10-30 clients)
Ring 1  Hybrid coaches (S&C + running + HYROX)
Ring 2  Endurance-only coaches (running, cycling, triathlon)
Ring 3  Small gyms & studios (2-5 coaches, multi-disciplinary)
Ring 4  Sport academies & federations
```

Each ring buys for slightly different reasons — Ring 0 wants the
decision loop; Ring 1 wants the multi-discipline taxonomy; Ring 3 wants
multi-coach orgs and per-coach reports.

## The narrative

One sentence: *Metron is a calm coach OS — the priority queue every
Monday morning, the six-pillar dashboard for every client, the
discipline-aware analytics behind every decision.*

Three-line elevator pitch:

> Independent coaches juggle 10 to 40 clients across strength, running,
> HYROX, and general fitness, and their tools force them to copy-paste
> between a delivery app, a spreadsheet, and Calendly. Metron is the
> coach OS that replaces the stitched stack with one discipline-aware
> workflow — a priority queue every Monday, evidence behind every
> decision, a calm client portal underneath. Built on a six-pillar
> framework that adapts to each client's sport.

## Content engine

A weekly cadence, three formats:

### Newsletter — *The Coach OS* (free, weekly)

A 600-word essay on a single coaching decision, anchored in a real
example. Examples:

- "When ACWR crosses 1.5: the deload conversation"
- "The hybrid athlete's load-balance problem"
- "Why we stopped showing pillar scores to clients"
- "Reading a check-in: the four signals that matter"

Tone matches the docs — calm, evidence-led, specific. Distribution: own
site + Substack mirror. Goal: 5,000 subscribers in 12 months. Funnel: ~3%
opt-in to a 14-day Pro trial.

### Technical blog (own domain)

Less frequent (twice a month), more detailed. Examples:

- "Implementing per-discipline pillar adaptations"
- "The schema behind multi-coach organisations"
- "Why we ship the iOS frame on desktop too"
- "Designing for the coach-in-the-loop AI pattern"

Cross-posted to HackerNews, Lobsters, and selected sub-communities. Goal:
SEO + recruiting (we want the engineering bar visible).

### Podcast spots (guest appearances)

Existing coaching podcasts (e.g. *Iron Culture*, *Sigma Nutrition Radio*,
*The Strength Coach Podcast*) reach our exact audience. Target one guest
spot per month from the founder, talking about coaching decisions — never
selling the product. The product mention is in the bio.

## Distribution channels

| Channel | Why | Effort | Investment level |
| --- | --- | --- | --- |
| Newsletter | Compounds; owned audience | High weekly | Heavy |
| SEO content | Long-tail coach queries | Medium | Medium |
| Podcasts | Built-in authority | Medium | Light |
| Twitter / X | Founder-led; coach community is active | Daily | Medium |
| Instagram | Coach demos + client wins | 3×/wk | Medium |
| YouTube | Workflow walk-throughs | 1×/wk | Heavy |
| Cold email | Targeted lists of certified coaches | Weekly | Light |
| Communities | r/personaltraining, CrossFit forums | Daily | Light |
| Partnerships | Below | Variable | Medium |

The honest priority order for the first 12 months: **Newsletter → SEO →
Twitter → Podcasts → Communities**. Everything else is opportunistic.

## Partnerships

Three categories, all conditional on Pro tier maturity:

### Certifying bodies

NSCA (CSCS), NASM, USA Cycling, USATF. Pitch: a discount for credentialed
coaches in exchange for inclusion in their resource directory. Low-cost,
high-trust signal.

### Hybrid events

HYROX, Spartan, Hyrox-adjacent gyms. Pitch: free Pro for affiliate
coaches running official prep programs, in exchange for being the
recommended coaching tool in their pre-event communications.

### Gym chains

Independent boutique gyms running personal training. Pitch: white-label
Studio tier for in-gym coaches. Revenue share if we exceed an MRR target
per gym.

## Pricing experiments

- **Founding coach** — first 200 customers at $9/month, locked for life.
  Generates early MRR + a testimonial pool.
- **Reverse free trial** — sign up for Pro, pay $0 for 14 days, then
  default to Pro. Higher conversion than "upgrade later."
- **Public roadmap discount** — coaches who publicly endorse get 50% off
  for 6 months.
- **Annual auto-discount** — 2 months free on annual paid upfront.

## Metrics that matter

| Stage | North star | Target by month 12 |
| --- | --- | --- |
| Awareness | Newsletter subscribers | 5,000 |
| Trial | Pro trial starts / month | 200 |
| Conversion | Trial → paid % | 30% |
| Retention | 6-month net retention | 105% |
| Expansion | Studio upgrades / quarter | 5 |
| Revenue | MRR | $30,000 |

These are aggressive but plausible for a tight beachhead + content
engine.

## What we deliberately don't do at GTM v1

- Paid acquisition. Performance ads for SaaS in this niche are too
  expensive relative to LTV. Revisit at Series A.
- A B2C "find a coach" marketplace. Tempting but a different business.
- Influencer sponsorships. Hard to measure, easy to misalign with our
  evidence-led narrative.
- A free tier. The $29 Starter + 14-day Pro trial is the floor — we want
  customers who commit a meaningful amount, not freeloaders.

## Sequencing with the roadmap

GTM ramp ties to product readiness:

- **Months 1–3**: Pre-launch newsletter, ship the AI decision brief.
- **Months 4–6**: Public launch. Founding-coach pricing live. Aim for 100
  paying coaches.
- **Months 7–9**: Studio tier launch. First 5 gym partnerships.
- **Months 10–12**: International expansion (UK, Australia). Native push
  notifications. iOS app TestFlight.

See [18 — Roadmap](./18_ROADMAP.md) for product-side sequencing.
