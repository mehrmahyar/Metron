# 20 — Glossary

Status: Authoritative.

→ Previous: [19 — Risks and open questions](./19_RISKS_AND_OPEN_QUESTIONS.md) · Next: back to [00 — README](./00_README.md)

Every domain term used across the doc set. Alphabetical. Two to four
sentences each, with the formula or source of truth where applicable.

---

**ACWR (Acute:Chronic Workload Ratio)**
A ratio comparing recent training load (typically the last 7 days) to
chronic load (a 21- or 28-day rolling average). Values in the 0.8–1.3
band are considered safe ramping territory; 1.3–1.5 is amber; above 1.5
is red. The ratio is the headline metric on the Load pillar for strength,
running, cycling, and HYROX disciplines.

**AiRun**
A persisted record of a single AI invocation — input, output, prompt
version, coach decision (approve / edit / reject), timestamp. Lets
coaches and the support team replay any model output and underpins the
prompt-version eval system. See [13 — AI layer](./13_AI_LAYER.md).

**AMRAP**
"As Many Rounds As Possible" — a CrossFit-style workout structure
scoring by total rounds + reps in a fixed time. Surfaces on the
Functional discipline's WODs pillar.

**Block (program block)**
A grouping of exercises within one session of a program week — e.g.
"Lower A" might contain back squat + RDL + walking lunge. Sits between
ProgramWeek and ProgramExercise in the schema.

**Check-in**
The structured weekly signal a client submits: five 1–5 wellbeing
sliders (sleep, energy, stress, soreness, mood), an optional pain flag
+ note, and a free-text reflection. Persists as a `Checkin` row.

**Coach OS**
The product narrative — Metron as the operating system for coaches,
replacing the stitched stack of delivery tool + spreadsheet + Calendly +
inbox. See [01 — Vision](./01_VISION.md).

**Decision brief**
A 2–3 sentence draft paragraph the AI layer composes per check-in. It
diagnoses what's happening, cites the evidence, and recommends an
adjustment. The coach approves, edits, or rejects before it counts.

**Discipline**
First-class concept for "what is this client training for." Seven
options ship: `strength · running · cycling · hyrox · functional · team ·
general`. Drives pillar labels, key metrics, check-in prompts, and
program suggestions. See [03 — Disciplines](./03_DISCIPLINES.md).

**e1RM (estimated 1-rep max)**
A calculated maximum lift weight derived from a heavier rep set
(e.g. Epley: `1RM = weight × (1 + reps/30)`). Lets coaches track strength
progress without forcing true 1RM tests every week. The 1RMs pillar
on the strength discipline reports e1RM trends.

**FTP (Functional Threshold Power)**
Cycling's primary intensity benchmark — the highest steady-state power
a rider can sustain for approximately one hour. Drives the cycling
discipline's FTP pillar and underpins zone-based training.

**HYROX**
Hybrid fitness race format alternating 1 km runs with functional
stations (sled, lunges, rowing, burpees, wall balls). The HYROX
discipline's pillars surface event time and run/station split balance.

**IF (Intensity Factor)**
Cycling normalised power for a session divided by the rider's FTP. A
session IF of 1.0 means it averaged threshold; 0.6 is recovery. Inputs
into the Load (TSS) pillar.

**Monotony**
Foster's measure of training-load variation — daily load mean divided
by daily load standard deviation, over a 7-day window. High monotony
(>2.0) with high load increases injury risk; surfaces as a stat tile
under the Load pillar.

**NP (Normalised Power)**
Cycling's "effective" power for a variable-intensity ride, weighted to
reflect the metabolic cost. Used together with IF to compute TSS.

**PEI (Performance Efficiency Index)**
Internal score combining log volume, sRPE trend, and recovery markers.
Used as a leading indicator of overreaching on the Adaptation pillar for
strength + HYROX + functional disciplines.

**Pillar**
One of six tiles on every client's profile. The shape is fixed; the
labels and computations vary by discipline. See
[08 — Six pillars analytics](./08_SIX_PILLARS_ANALYTICS.md) and
[03 — Disciplines](./03_DISCIPLINES.md).

**Priority queue**
The ordered list on the coach Home of clients who need attention this
week. Scored by load risk, recovery delta, pain flags, review-due
status, and adherence delta. See
[12 — Home and Priority Queue (in legacy spec)] and
[13 — AI layer](./13_AI_LAYER.md) for scoring.

**Program**
The reusable training plan unit — a name + duration in weeks + a
hierarchy of weeks → blocks → exercises. Programs are tagged with a
discipline (or null = generic) so the right templates surface for each
client. See [09 — Programs and exercises](./09_PROGRAMS_AND_EXERCISES.md).

**Q-conclusion-source**
The chart card format used throughout the analytics surface: every
chart leads with a question ("Is Sarah's load safe?"), states a
conclusion ("ACWR 1.52 — above safe band"), and cites a source ("18
sessions over 28 days"). Codifies the evidence-led narrative.

**Roster pulse**
The single-screen overview of every client's six-pillar status as a
colour-coded dot matrix, plus aggregate pillar distribution. Coach
opens it Monday morning to scan the whole book before diving into the
priority queue. Lives at `/coach/clients/pulse`.

**Severity tone**
Discrete bucket for pillar values — `good · warn · risk · muted · info`.
Drives the colour of dots, borders, and badges. The worst tone across
a client's six pillars determines their card border colour on the
Pulse view.

**Service (bookable)**
A coach-defined session template (e.g. "60-minute strength session,
$80, no approval, capped at 12/week") that clients book against. Plus
the schema for the `Service` model.

**Six pillars**
The framework — every client's profile reports six pillar tiles
answering six pillar questions. The legacy strength shape is
Performance / 1RMs / Load / Adaptation / Precision / Body. Other
disciplines substitute the second through fifth slots.

**sRPE (session Rating of Perceived Exertion)**
A 1–10 self-rated effort score multiplied by session duration in
minutes, producing an "internal load" value. Aggregated weekly and used
in monotony + strain + ACWR calculations.

**Strain**
Foster's product of weekly load and monotony. High strain windows
correlate with elevated injury risk. Surfaces as a stat tile under the
Load pillar.

**Threshold band**
A coloured horizontal band on a trend chart marking the safe / warn /
risk zones for that metric. Example: ACWR has bands at 0.8, 1.3, and
1.5. Visible on the analytics drill-down charts.

**TSS (Training Stress Score)**
Cycling's structured load metric: `(seconds × NP × IF) / (FTP × 3600) ×
100`. A 1-hour ride at threshold equals 100 TSS. Weekly TSS drives the
cycling discipline's Load pillar.

**VDOT**
Jack Daniels' running performance index — a single number summarising
race fitness across distances. Trends upward as a runner improves;
surfaces on the running discipline's Performance pillar.

**Wellbeing slider**
One of the five 1–5 sliders in the weekly check-in: sleep, energy,
stress, soreness, mood. The labels stay constant; the per-discipline
prompts framing them vary.

**WOD (Workout of the Day)**
A CrossFit-style workout, typically a named benchmark (Fran, Grace,
Cindy). Surfaces on the Functional discipline's WODs pillar as
time / score trends.
