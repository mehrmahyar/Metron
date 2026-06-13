# 08 — Six pillars analytics

Status: Mixed — the pillar tile system is Authoritative; the computation
engine (real-data ingest, scheduled jobs, `MetricObservation` storage) is
Proposed.

The pillar system is the analytics differentiator. Every client always
has six pillars. The labels change per [discipline](./03_DISCIPLINES.md);
the underlying computation is shared.

→ Previous: [07 — API contract](./07_API_CONTRACT.md) · Next: [09 — Programs](./09_PROGRAMS_AND_EXERCISES.md)

## The six pillars (strength canonical form)

| # | Pillar | Question | Primary metrics |
| --- | --- | --- | --- |
| 1 | Performance Capacity | "Is the client getting stronger / fitter?" | `e1rm.*`, performance trend slope |
| 2 | 1RMs / Baselines | "What is the current strength?" | latest `e1rm` per tracked lift |
| 3 | Load Management & Risk | "Is volume safe to ramp?" | ACWR, weekly volume ramp, monotony |
| 4 | Adaptation & Efficiency | "Adapting or accumulating fatigue?" | PEI, sRPE load, density index |
| 5 | Precision & Compliance | "Training at intended intensity?" | mean relative intensity, intensity creep |
| 6 | Body Composition | "Body moving toward goal?" | 7-day rolling BW, LBM, FFMI, BMR |

The question column matters. Every pillar tile in the UI shows the value
in row 1 and an evidence sub-line in row 2; the question is the design
brief for that tile.

## Per-discipline pillar mapping

The tile shape is constant — six tiles in a `3 × 2` grid — but the labels
and questions change. The full mapping lives in
`prisma/seed.ts:disciplines[].pillarsSpec`. Summary:

| Discipline | P1 | P2 | P3 | P4 | P5 | P6 |
| --- | --- | --- | --- | --- | --- | --- |
| `strength` | Performance | 1RMs | Load | Adaptation | Precision | Body |
| `running` | Performance | Pace | Load (ACWR) | Recovery | Adherence | Body |
| `cycling` | Performance | FTP | Load (TSS) | Recovery | Adherence | Body |
| `hyrox` | Performance | Splits | Load | Recovery | Adherence | Body |
| `functional` | Performance | WODs | Load | Recovery | Adherence | Body |
| `team` | Performance | Availability | Load | Recovery | Adherence | Body |
| `general` | Consistency | Strength | Cardio | Sleep | Mood | Body |

The pillar **purpose** stays the same across disciplines (P3 always
answers "is the load safe", P5 always answers "are we executing the
plan"). The vocabulary differs to match the discipline's idiom.

## Storage shape

In the shipped MVP, each client carries six `Pillar` rows keyed by the
discipline-specific pillar key:

```ts
Pillar { clientId, key: "load", value: "1.52", tone: "risk", sub: "ACWR" }
Pillar { clientId, key: "perf", value: "+6%",  tone: "good", sub: "e1RM 8w" }
// …six total per client
```

The `value` is a display string, not a raw number. The `tone` follows the
[status palette](./05_DESIGN_SYSTEM.md). The `sub` is the short evidence
caption.

In the future analytics engine (Proposed), the underlying raw metrics will
live in a separate `MetricObservation` table and the `Pillar` row will be
derived nightly. The shipped MVP writes pillars directly during seed and
edits them via future-mark-as-done logic — there is no live recomputation
yet.

## Computation rules (per metric)

The formulas below are the canonical definitions. They are advisory in the
shipped MVP (no live data engine), and binding for the Proposed analytics
engine. See `lib/metric-analytics.ts` in REVISION for the in-progress
implementation.

### Estimated 1-Rep Max (`e1rm`)

- **Epley:** `e1RM = load × (1 + reps / 30)`.
- **Brzycki** (for reps ≤ 4): `e1RM = load × 36 / (37 − reps)`.
- **Set selection:** heaviest set in the session with RPE ≤ 9. If no RPE
  recorded, heaviest unconditionally.
- **Confidence:** PARTIAL until 4 weeks of sessions logged.

### Performance trend slope (`performance_trend`)

- Linear regression slope of `e1rm` over the last 8 weeks, normalised to
  %/week.
- Output: `{ slopePctPerWeek, r2 }`.
- Bands: `> 0.5%/wk` = progressing; `±0.5%/wk` = plateau;
  `< -0.5%/wk` = regressing.

### ACWR (`acwr`)

- `acwr = avgDailyLoad(last 7d) / avgDailyLoad(last 28d)`.
- Daily load = Σ(reps × loadKg) for strength sets that day; for endurance,
  sessionRPE × durationMin (sRPE load).
- **Bands:**
  - **Good:** 0.8 ≤ ACWR ≤ 1.3
  - **Warn:** 1.3 < ACWR ≤ 1.5 *or* 0.5 ≤ ACWR < 0.8
  - **Risk:** ACWR > 1.5 *or* ACWR < 0.5
- Minimum 14 days of training history before publishing.
- Caveat: ACWR's predictive value is contested in the literature. The
  product treats it as a *ramp-rate sanity check*, not an injury
  predictor; the UI and marketing must echo that framing.

Sarah Jones (demo) sits at 1.52 — fractionally past the risk threshold,
which is why her row leads the priority queue.

### Weekly mileage / weekly TSS

For `running` and `cycling`, the load pillar replaces ACWR's input with
the discipline-native unit:

- **`weekly_mileage`** (km): straight sum of all run distances in the
  week. Ramp computed as `(thisWeek - last4WkAvg) / last4WkAvg`.
- **`weekly_tss`**: sum of `tss = (durationMin × IF² × 100) / 60` across
  rides, where `IF = NP / FTP`. Coaches with a Strava/Wahoo/Garmin
  connector will eventually get this auto-ingested.

Bands mirror ACWR (green ramp ≤ 10%, amber 10–25%, red > 25%).

### Monotony & strain

- **Monotony** = mean(dailyLoad, 7d) / sd(dailyLoad, 7d).
- **Strain** = monotony × weeklyLoad.
- Monotony > 2.0 = warn; > 2.5 = risk.
- These two ride on top of the load pillar's drilldown chart.

### sRPE load (session)

- `sessionLoad = sessionRPE (1–10) × durationMin`.
- Stored per workout; aggregated weekly.

### PEI — Performance Efficiency Index (`pei`)

The proprietary metric the demo shows. Defined as `e1rm / sessionLoad` for
the headline lift over an 8-week rolling window. Captures "are they
getting more output per unit of effort." Bands:

- **Good:** PEI rising or stable.
- **Warn:** PEI down 5–10% in 4 weeks.
- **Risk:** PEI down > 10% in 4 weeks.

Marcus Lee (demo) has PEI down 8% — adaptation pillar shows warn.

### FTP (`ftp`)

For cyclists. Ramp test or 20-minute test × 0.95. Stored as the latest
authoritative value with a freshness window of 90 days.

### VDOT (`vdot`)

For runners. From Jack Daniels' tables, computed from any race or
threshold time. Tracks long-term running fitness independent of weekly
mileage.

### Body composition

The body pillar is the cross-cutting one — every discipline carries it.

- **`bodyweight.rolling7`** — 7-day rolling mean. Reduces day-to-day
  noise; the demo's `bodyweightSeries` is this smoothed series.
- **`ffmi`** — Fat-Free Mass Index `= LBM / height² + 6.1 × (1.8 − height_m)`.
  Off by default; coach-toggle.
- **`waist_hip_ratio`** — informational only.

## The Q → conclusion → source pattern

Every chart in the `/coach/clients/[id]/analytics/*` tree uses the same
three-line frame:

```
Q  Is Sarah ramping volume safely?
   [ ACWR chart with threshold bands ]
▲  ACWR 1.52 — above the 1.3 safe band.
—  From 23 strength sets, last 28 days.
```

This pattern is described in detail in [05 — Design system](./05_DESIGN_SYSTEM.md);
in this doc the rule is: **every chart in this pillar tree must state a
conclusion and cite its source.** A chart that cannot is not shipped.

## Threshold bands (defaults table)

| Metric | Good | Warn | Risk |
| --- | --- | --- | --- |
| ACWR | 0.8–1.3 | 1.3–1.5 or 0.5–0.8 | > 1.5 or < 0.5 |
| Weekly mileage ramp | < 10% | 10–25% | > 25% |
| Weekly TSS ramp | < 10% | 10–25% | > 25% |
| Monotony | < 2.0 | 2.0–2.5 | > 2.5 |
| Performance trend | > 0.5%/wk | ±0.5%/wk | < −0.5%/wk |
| PEI delta (4w) | rising or flat | −5% to −10% | < −10% |
| Wellbeing avg (5 sliders) | ≥ 4.0 | 3.0–3.9 | < 3.0 |
| Pain flag | absent | first mention | recurring |

Thresholds are coach-configurable in the planned `MetricThreshold` table.
The shipped MVP uses the defaults above as constants.

## Data quality safeguards

Three rules govern when a number is shown vs hidden:

1. **`minDataPoints`** — each metric carries a minimum sample threshold.
   Below it, the pillar shows `muted` tone with sub-text "Not enough data."
2. **`freshDays`** — each metric carries a freshness window. Older than
   that, the pillar still shows the last value but with a faded "stale"
   indicator.
3. **Confidence (`FULL` vs `PARTIAL`)** — derived from sample size and
   regression r². PARTIAL values are shown with a "~" prefix in coach
   UI; client UI shows the friendly version unchanged.

## Discipline-specific chart adaptations

The same chart frame, different content per discipline:

- **`strength` Load chart:** ACWR line + threshold bands + monotony
  sparkline.
- **`running` Load chart:** weekly mileage bars + ramp % above each + a
  trend line.
- **`cycling` Load chart:** weekly TSS bars + IF column.
- **`hyrox` Load chart:** stacked weekly load (run vs station) + ACWR.
- **`functional` Load chart:** weekly volume + session strain.
- **`team` Load chart:** GPS load + sprint count + jump count.
- **`general` Cardio chart:** weekly aerobic minutes + steps avg.

All Proposed; only the strength load chart ships in the MVP today
(`/coach/clients/sarah-jones/analytics/load`).

→ Next: [09 — Programs & exercises](./09_PROGRAMS_AND_EXERCISES.md)
