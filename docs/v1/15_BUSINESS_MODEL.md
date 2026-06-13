# 15 — Business model

Status: Proposed.

→ Previous: [14 — Onboarding and auth](./14_ONBOARDING_AND_AUTH.md) · Next: [16 — Go to market](./16_GO_TO_MARKET.md)

## Pricing thesis

Coaches will pay for software that demonstrably saves them time **and**
makes them better at their job. Most current tools optimise only the
first — they're convenient program-delivery surfaces. Metron's pitch is
the second: the analytics + decision-brief loop is the line item.

That changes how we price. Single-tier flat SaaS undersells Pro coaches
who'd happily pay 4× for AI briefs and exports. Pure per-client metering
hurts our beachhead (small coaches with 10–15 clients who can't justify
$10/seat). The compromise is a three-tier structure with a generous
client cap on Starter, AI + exports gated to Pro, and multi-coach +
white-label on Studio.

## The three tiers

### Starter — $29 / coach / month

- 1 coach seat
- Up to **15 active clients**
- All 7 disciplines
- Programs + exercises CRUD
- Check-ins + inbox
- Calendar + services
- Manual reports (HTML, no PDF)
- Community support

The price beats TrueCoach's entry tier ($24.99 for 5 clients, $44.99 for
15) on per-client cost, and includes the multi-discipline taxonomy as
table stakes. The 15-client cap encourages upgrade once a coach commits
full-time.

### Pro — $79 / coach / month

Everything in Starter, plus:

- Up to **60 active clients**
- **AI decision brief** (per check-in)
- **AI insight cards** (weekly roster scan)
- **AI suggested replies** in inbox
- **PDF report generation** (client + roster)
- GDPR data exports
- Bookable services payment-on-book (Stripe)
- Priority email support

This is the centre of the pricing wedge. Pros pay 2.7× Starter to add the
AI loop + monetisation. The AI cost ceiling (under $0.50/coach/month —
see [13 — AI layer](./13_AI_LAYER.md)) means high margin.

### Studio — from $249 / month + $19 / additional seat

Everything in Pro, plus:

- **Multi-coach organisation** (CoachMembership)
- Up to 5 coach seats included; $19/seat after
- **Up to 250 active clients**, then $1/client/month
- Per-coach reports + audit trail
- **White-label** (logo, accent colour, custom domain)
- Custom integrations (Zapier, webhook, CSV import)
- Dedicated CS contact + 99.9% SLA
- HIPAA-grade data handling on request

For small gyms, sport academies, and physio practices running 2–5 coaches.
The seat + client metering keeps growth aligned with the customer's
business.

## What's free

- Client surface: always free. Clients never pay Metron. Their access is
  bundled into the coach's subscription.
- 14-day trial of Pro for every new Starter signup. No card required.
- Open-source design system + iOS frame components on GitHub (later) — a
  small content-marketing surface, not a product.

## Per-client billing (Proposed, Pro+)

Coaches who charge clients monthly often dual-bill: their coaching fee on
Stripe + a separate fitness-tool subscription. Pro+ folds the second into
the first: the coach's clients pay one invoice to the coach's branded
checkout, Metron takes a thin platform fee, the coach keeps the rest.

- Coach sets per-client package prices in `/coach/settings/billing`.
- Stripe Connect (Express accounts) handles payouts.
- Platform fee: **3% + $0.30 per transaction** on top of Stripe's own fees.
- Coach can disable platform fee on Studio with a flat $100/mo override.

This becomes a significant revenue line at scale without compromising the
core SaaS pricing.

## Cost structure (rough)

| Cost | At 1,000 paying coaches (mix: 60% Starter, 35% Pro, 5% Studio) |
| --- | --- |
| Infra (Vercel + Postgres + R2 storage) | ~$2,500/mo |
| LLM (Pro tier × 350 coaches × $0.50) | ~$175/mo |
| Stripe processing | ~$2,000/mo |
| Email (Resend / Postmark) | ~$300/mo |
| Tools (Sentry, Linear, etc.) | ~$500/mo |
| **Total infra COGS** | **~$5,475/mo** |
| MRR | ~$57,000 (calc below) |
| **Gross margin** | **~90%** |

MRR calc: 600 × $29 + 350 × $79 + 50 × $249 = $17,400 + $27,650 + $12,450 =
$57,500.

## Annual + introductory pricing

- 2 months free on annual (16.7% effective discount).
- $9 founding-coach tier for the first 200 customers, locked for life.
  Marketing function — see [16 — Go to market](./16_GO_TO_MARKET.md).
- Discounts for certified S&C / CSCS coaches on proof of credential.

## Cancellation + downgrade

- Self-serve cancel from `/coach/settings/billing` — no retention dark
  patterns.
- Downgrade to Starter retains all data but disables AI surfaces and
  caps to 15 active clients (excess clients become read-only).
- Subscription pause: up to 60 days/year, free, retains data.

## Stripe integration outline (Proposed)

- Stripe Checkout for the coach's own subscription.
- Stripe Customer Portal for self-serve billing changes.
- Stripe Connect (Express) for coach → client payouts on Pro+.
- Webhook handler at `/api/stripe/webhook` syncs subscription state to a
  `Subscription` model (Proposed). Status cached on `Coach.subscription`
  for fast UI checks.

## Refund policy

- 30-day money-back on any subscription, no questions asked.
- Pro-rated refund on cancellation mid-cycle.
- AI usage is not refundable.

## What we explicitly don't do

- We don't sell our own training plans (we're a tools company, not a
  content company — coaches deliver the content).
- We don't run a marketplace pairing clients with coaches at v1. That's a
  separate, harder business — see [19 — Risks](./19_RISKS_AND_OPEN_QUESTIONS.md).
- We don't sell anonymised aggregate data. Coaches' and clients' data is
  theirs; we hold a processing licence to deliver the service.

## Where this sits in the roadmap

Pricing goes live with public launch (see [16 — GTM](./16_GO_TO_MARKET.md)
and [18 — Roadmap](./18_ROADMAP.md)). The MVP currently has no billing —
the priority is product-market fit signal, then we layer commerce on top.
