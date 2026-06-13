# 13 — AI layer

Status: Deterministic-first. The decision brief, pillar values, insight copy,
and priority queue are computed by a **deterministic evidence engine** (rules +
formulas in `lib/analytics/*`) — **no LLM**. This is a cost and trust choice:
every flag shows its formula and source, with no black-box model deciding
anything about an athlete. An optional LLM phrasing layer is a future,
flagged, off-by-default enhancement — not a dependency. The AiRun audit trail
below applies only if/when that optional layer ships.

→ Previous: [12 — Reports and exports](./12_REPORTS_AND_EXPORTS.md) · Next: [14 — Onboarding and auth](./14_ONBOARDING_AND_AUTH.md)

## Principle: coach-in-the-loop, always

No AI output ships to a client without a human coach approving it.
Every generated artefact is a **draft** the coach sees, edits, and
explicitly publishes. This is product policy, not a setting. It protects
the coaching relationship and limits the blast radius of a model hallucination.

The pattern across every AI surface:

```
Trigger             →  AI draft                   →  Coach decision
─────────────────────────────────────────────────────────────────────
New check-in        →  Decision brief paragraph   →  Approve / edit / reject
Program edit        →  Diff summary               →  Commit / cancel
Weekly cadence      →  Roster priority queue      →  Review one-by-one
Report generation   →  Narrative paragraph        →  Edit + sign + send
Client message      →  Suggested reply            →  Send / rewrite / discard
```

Each interaction creates an `AiRun` row (see schema below) so coaches can
audit what the model said, what they did with it, and what the cost was.

## Decision brief

The flagship surface. Already visible at `/coach/clients/[id]` as a static
example.

**Input** (assembled by `lib/ai/buildBriefContext.ts`, Proposed):

- The client's discipline (`Client.disciplineId`) — controls vocabulary.
- The latest check-in (5 sliders + pain + reflection).
- The last 14 days of workout logs.
- The current pillar values + tones.
- The current program week + this week's planned sessions.
- Any priority queue flags currently raised.

**Prompt template** (Proposed, varies by discipline):

```
You are an evidence-led {discipline} coach.
Client: {name}, week {week}/{weeks} of {programName}.
Latest pillars: {pillars}.
Latest check-in: sleep {s}, energy {e}, stress {st}, soreness {so}, mood {m}.
Pain note: {pain or "none"}.
Last 14 days logs (summary): {workoutsSummary}.

Write a 2–3 sentence decision brief in this format:
1. One-sentence diagnosis (what's happening).
2. One-sentence rationale (why, citing the metric).
3. One-sentence recommendation (what to change this week).

Tone: calm, specific, no hype. Use {discipline}-appropriate metrics.
```

**Output** — a 60–80 word paragraph rendered into the decision-brief card
with an "Approve & save" button. Approving copies the text into the
client's Reports stream and offers to send it as a thread message.

## Priority queue scoring (Proposed)

Today the priority queue is hand-curated demo data. The scoring model:

```
score(client) =
    w_load    * loadRiskComponent(client)
  + w_recover * recoveryDeltaComponent(client)
  + w_pain    * painFlagComponent(client)
  + w_review  * reviewDueComponent(client)
  + w_adher   * adherenceDeltaComponent(client)

severity = "risk" if score > 8 else "warn" if score > 5 else "info"
```

Each component normalises to 0–10. Weights tunable per coach (the coach can
say "I care less about pain notes, more about adherence drops"). The
output drives the Home priority queue ordering and the wording of each
priority card.

The discipline-aware part: `loadRiskComponent` looks at ACWR for strength,
weekly mileage ratio for running, TSS ratio for cycling, etc.

## Insight generation (Proposed)

Beyond per-client briefs, the AI generates **roster-level insights** weekly:

- "Three clients (Sarah, Tom, Mia) hit a load risk threshold this week —
  cluster around your Tuesday squat session?"
- "Marcus's pace VDOT improved 4% but his sleep dropped 0.7. Worth a check-in?"
- "You haven't logged a check-in for Priya in 12 days. Sweep?"

These render at the top of the coach Home as dismissible cards. Coach can
ack ("got it"), defer, or open the relevant client. Persisted as `Insight`
rows.

## AiRun audit trail

```prisma
model AiRun {
  id            String      @id @default(cuid())
  coachId       String?
  userId        String?
  checkinId     String?
  type          String      // "decision-brief" | "priority-score" | "insight" | "report-narrative"
  promptVersion String
  inputJson     String      // serialized JSON
  outputJson    String      // serialized JSON
  status        AiRunStatus // DRAFT | APPROVED | EDITED | REJECTED
  createdAt     DateTime    @default(now())
}
```

Every model invocation writes a row. The audit lets a coach (or a customer
support team) replay what the model said and what happened next. Critical
for trust and for prompt-version regression analysis.

## Model + cost posture

- Default model: a current generation general-purpose LLM (Claude or
  OpenAI gpt class). The decision brief is small (~500 input tokens, ~120
  output) — fractions of a cent per generation.
- Fallback: a smaller / cheaper model for non-critical surfaces (insights,
  message suggestions).
- Cost budget: aim for under $0.50/coach/month in LLM spend at the
  steady-state usage pattern (one decision brief per client per week +
  three insights). Re-evaluate quarterly.
- Caching: identical context within a 12-hour window returns the cached
  output. Coach explicit "regenerate" bypasses the cache.

## Prompt versioning + evals

- Every prompt template carries a `promptVersion` ("decision-brief.v3").
- Changes ship behind a `promptVersion` flag with an A/B rollout — 10% of
  coaches see the new version for two weeks.
- Eval suite: 50 hand-graded check-in → brief pairs covering all 7
  disciplines and the most common patterns (deload week, pain note, big
  PR, missed sessions). New prompt versions must hit ≥4.2/5 average grade
  to promote.

## Safety guardrails

- The model never references medical conditions or names a diagnosis.
  Pain notes get acknowledged ("knee tightness reported") but never
  interpreted ("likely IT band syndrome"). System prompt enforces.
- The model never recommends supplements or medication.
- Hard cap on output length to prevent drift into long-form essays.
- Any output containing the words "diagnose / prescribe / medication"
  triggers a hold + coach-only flag for review.

## What ships in v1 vs v2

| Surface | v1 | v2 |
| --- | --- | --- |
| Decision-brief draft on client profile | static demo | live, per-check-in |
| Priority queue scoring | hand-curated demo | live, per-coach weights |
| Insight cards on Home | – | live |
| Message suggestions in inbox | – | live |
| Report narrative draft | – | live |

See [18 — Roadmap](./18_ROADMAP.md) for sequencing.
