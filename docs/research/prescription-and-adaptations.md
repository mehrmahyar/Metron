# Prescription Schemes & the Invisible-Adaptations Library

> Domain research spec. Two deliverables for an engineer building (A) a richer program
> schema and (B) a curated client-facing content module.
> Status: **Research — not canon.** This is input to a brief, not a canon doc. Nothing
> here ships until promoted via `agent-briefs/T-NN_*.md` and (for any schema change)
> explicit approval per CLAUDE.md §2.6.
>
> House constraints honored throughout: deterministic-first (no LLM, no fabrication),
> discipline-aware, every physiological claim sourced or clearly hedged, calm/no-shame
> client surfaces, no nutrition / wearables / medical advice.

---

## 0 · Grounding: what exists today (read before changing anything)

The current program body is **flat**:

```prisma
ProgramExercise { name, sets:Int, reps:Int, loadKg:Float?, rpe:Float?, restSec:Int?, notes:String?, order:Int }
  └─ ProgramBlock (one training day: dayIndex 0–6, name, order)
       └─ ProgramWeek (weekIndex, name)
            └─ Program (disciplineId?, goal, level, sessionsPerWeek, …)
```

`WorkoutLog` (what the client records) is also flat and **identically shaped**:
`{ exerciseName, sets:Int, reps:Int, loadKg:Float, rpe:Float?, notes:String? }`.

The load math any new scheme must stay compatible with (verified in source):

- **Volume / session load** — `lib/analytics/metrics/acwr.ts:sessionLoad()` =
  `sets × reps × loadKg`. This single function feeds **ACWR, monotony, and strain**
  (`monotony.ts` imports `sessionLoad`). It assumes every set in a `WorkoutLog` row is
  the *same* reps × load. That assumption is the crux of Part A's load-math notes.
- **e1RM** — `lib/analytics/metrics/e1rm.ts:bestE1rmByExercise()` picks the **single
  heaviest qualifying set** (Brzycki ≤ 4 reps, Epley above; RPE ≤ 9 or RPE absent;
  unconditional heaviest fallback). It already operates per-set conceptually — it just
  receives one (load, reps) pair per row today.
- **sRPE load** — canon (`docs/v1/08 §sRPE`) = `sessionRPE × durationMin`. Used for
  endurance disciplines; not yet stored (no duration field on `WorkoutLog`).
- **Discipline taxonomy is canon** (`docs/v1/03`): `strength · running · cycling · hyrox
  · functional · team · general`. Pillar P3 is always "is the load safe", P5 always "are
  we executing the plan."

**Design implication that drives everything below:** "one row = N identical sets" cannot
represent a pyramid, a drop set, or 12/10/8/6. The additive fix is a **per-set
representation** plus a few row-level descriptors (scheme, group, tempo, load mode). The
goal is the *minimum* additive surface that (a) lets a coach notate what they already
write on paper and (b) keeps `sessionLoad`/e1RM correct.

---

# PART A — Resistance & Conditioning Prescription Schemes

For each scheme: **definition · how coaches notate it · minimal fields · adaptation
targeted · discipline relevance.** Sources for adaptation claims are deferred to Part B's
library (so the "why" lives in one place); Part A cites methodology sources where the
*structure* itself has a named origin.

## A1 · Set / loading structures

### A1.1 Straight sets
- **Definition:** the same reps at the same load across all sets (3×8 @ 60 kg).
- **Notation:** `3 × 8 @ 60 kg`, `4 × 5 @ 80%`, `3 × 8 @ RPE 8`.
- **Minimal fields:** today's `{ sets, reps, loadKg | rpe }`. No change needed.
- **Adaptation:** depends on rep range + intensity (hypertrophy 6–12, strength 1–5).
- **Discipline:** all. The default; ~70% of prescribed work.

### A1.2 Ascending pyramid
- **Definition:** load rises (reps usually fall) set to set — 60×12, 70×10, 80×8.
- **Notation:** "pyramid up", or written per line: `12 @ 60 / 10 @ 70 / 8 @ 80`.
- **Minimal fields:** a **per-set list** `[{reps, load}]`. Cannot be expressed by a single
  `(sets, reps, load)` triple.
- **Adaptation:** built-in warmup→working-set ramp; broad stimulus across the
  force-velocity curve.
- **Discipline:** strength, functional, hyrox (strength portions).

### A1.3 Descending pyramid
- **Definition:** load falls as fatigue accrues, often reps rise — 80×6, 70×8, 60×10.
- **Notation:** "reverse pyramid" / "RPT" (reverse-pyramid training); per-set lines.
- **Minimal fields:** per-set list `[{reps, load}]`.
- **Adaptation:** top set when freshest (strength/neural), back-off volume for hypertrophy.
- **Discipline:** strength, functional.

### A1.4 Drop set
- **Definition:** take a set to/near failure, immediately reduce load, continue with
  little/no rest. One or more drops.
- **Notation:** `10 @ 40 → 8 @ 30 → 6 @ 20` or "3 × 10 + 2 drops". The arrow / "drop" is
  the convention.
- **Minimal fields:** per-set list with a **`dropFromPrev: boolean`** (or `restSec: 0`) flag
  so the logger renders the drop *attached* to the parent set, not as a fresh set.
- **Adaptation:** metabolic stress + high-threshold MU recruitment under fatigue
  (hypertrophy).
- **Discipline:** strength, functional. Time-efficient finisher.
- **Load-math note:** each drop is a real (reps × load) chunk → sum them all into
  `sessionLoad`. **Do not** multiply a single rep/load by total sets.

### A1.5 Rest-pause
- **Definition:** one heavy set, brief rests (~15–20 s), extra mini-sets to extend it —
  e.g. 8 reps, rest 15 s, 3 reps, rest 15 s, 2 reps.
- **Notation:** `8+3+2 @ 70` or "rest-pause to 13".
- **Minimal fields:** per-set list with a short `restSec` between mini-sets (or a
  `clusterRestSec` on the parent); the mini-sets share one load.
- **Adaptation:** effective-reps / high MU recruitment, density.
- **Discipline:** strength, functional.

### A1.6 Cluster set
- **Definition:** a target rep count broken into intra-set clusters with short
  intra-rest (e.g. 5 × (2 reps, 20 s rest) at a heavy load), keeping bar speed high.
- **Notation:** `5×2 @ 85%, 20 s intra-rest`, or "cluster 10 @ 85%".
- **Minimal fields:** `clusterSize`, `clusterRestSec`, plus the per-set load/total reps.
- **Adaptation:** strength/power with quality reps (less velocity loss than straight sets).
  Origin: Haff et al. cluster-training work.
- **Discipline:** strength, team (power), functional.

### A1.7 Top-set + back-off
- **Definition:** one heavy "top set", then reduced-load "back-off" sets for volume —
  1×3 @ 90%, then 3×6 @ 75%.
- **Notation:** `1×3 @ 90% then 3×6 @ 75%`; "top single + backoffs".
- **Minimal fields:** per-set list (the top set and the back-offs are different
  reps×loads). This is the **most common** non-straight pattern in strength coaching.
- **Adaptation:** strength expression (top) + hypertrophy/volume (back-off) in one slot.
- **Discipline:** strength, hyrox, functional, team.

### A1.8 Wave loading
- **Definition:** loads undulate in waves within a session (e.g. 5,3,1 then heavier 5,3,1),
  exploiting post-activation potentiation.
- **Notation:** "waves of 5/3/1", per-set lines across two waves.
- **Minimal fields:** per-set list. (No special flag — it's just an ordered load sequence.)
- **Adaptation:** strength/neural via PAP.
- **Discipline:** strength, team. Nice-to-have, not v1.

### A1.9 Per-set different loads/reps (the general case)
- **Definition:** the umbrella that A1.2–A1.8 are special cases of — e.g. `12/10/8/6` at
  rising load. Each set has its own reps + load (+ optional RPE).
- **Notation:** `12/10/8/6` (reps line) with a parallel load line, or per-line entries.
- **Minimal fields:** **this is the core additive primitive** — a per-set array. Once it
  exists, pyramids, top-set+backoff, 12/10/8/6, and drop sets are all *data*, not new
  schema branches.
- **Adaptation:** scheme-dependent.
- **Discipline:** all.

## A2 · Grouping structures

### A2.1 Superset
- **Definition:** two exercises performed back-to-back with minimal rest.
  - **Antagonist** (push/pull: bench + row) — fatigue management, high density.
  - **Agonist / compound** (two movements, same muscle: squat + leg press) — overload.
  - **Pre-exhaust** (isolation → compound: leg extension → squat) — target a lagging muscle.
- **Notation:** **`A1` / `A2`** labels (the universal convention): `A1 Bench 3×8`,
  `A2 Row 3×8`. The number after the letter = the round.
- **Minimal fields:** a **`groupId` + `groupRole` (e.g. "A1","A2")** on each exercise.
  Optional `supersetType` enum (antagonist | agonist | compound | pre-exhaust) for the
  "why" lookup.
- **Logger rendering:** **interleave by round** — show `A1 set 1`, then `A2 set 1`, then
  `A1 set 2`, … not all of A1 then all of A2. This is the single biggest logger-UX
  consequence of grouping.
- **Adaptation:** density / time-efficiency; pre-exhaust for lagging muscle emphasis.
- **Discipline:** strength, functional, hyrox, general.

### A2.2 Giant set
- **Definition:** 3+ exercises back-to-back for one muscle/region.
- **Notation:** `A1/A2/A3/A4`.
- **Minimal fields:** same `groupId` + roles; no new fields beyond superset.
- **Adaptation:** metabolic stress, work capacity.
- **Discipline:** functional, hyrox, general.

### A2.3 Circuit
- **Definition:** a sequence of stations cycled for rounds/time; often full-body.
- **Notation:** "Circuit ×3 rounds: …", or A1…An with a rounds count.
- **Minimal fields:** `groupId`, a group-level `rounds` (or `timeCapSec`), per-exercise
  reps/duration.
- **Adaptation:** conditioning, work capacity.
- **Discipline:** hyrox, functional, general, team (conditioning).

> **Render rule for all grouping:** the *group* is the unit. The logger groups by
> `groupId`, sorts within group by `groupRole`, and (for circuits) loops `rounds`.

## A3 · Time / density structures

### A3.1 AMRAP (as many reps/rounds as possible)
- **Definition:** max reps of one move, or max rounds of a sequence, within a fixed time.
- **Notation:** `AMRAP 10 min: 5 pull-ups, 10 push-ups, 15 squats`; or "AMRAP @ bodyweight".
- **Minimal fields:** `mode: "amrap"`, `timeCapSec`. **Reps are an outcome, not a
  prescription** — the plan stores the cap; the log stores rounds/reps achieved.
- **Adaptation:** work capacity, conditioning, muscular endurance.
- **Discipline:** functional, hyrox, general, team.

### A3.2 EMOM (every minute on the minute)
- **Definition:** start a prescribed amount of work at the top of each minute; rest the
  remainder.
- **Notation:** `EMOM 12: 3 power cleans @ 70%`.
- **Minimal fields:** `mode: "emom"`, `intervalSec` (usually 60), `rounds` (minutes),
  per-round reps/load.
- **Adaptation:** density, power-endurance, pacing under fatigue.
- **Discipline:** functional, hyrox, team, strength (power-EMOM).

### A3.3 For-time
- **Definition:** complete prescribed work as fast as possible; time is the score.
- **Notation:** `For time: 21-15-9 thrusters & pull-ups`.
- **Minimal fields:** `mode: "for_time"`, the rep scheme; log stores elapsed time.
- **Adaptation:** conditioning, pacing.
- **Discipline:** functional, hyrox.

### A3.4 Intervals (work:rest)
- **Definition:** repeated work bouts with prescribed rest — strength conditioning or the
  bridge to endurance.
- **Notation:** `8 × 40 s on / 20 s off`, `5 × 3 min @ threshold, 90 s rest`.
- **Minimal fields:** `mode: "interval"`, `workSec`, `restSec`, `rounds`, optional
  intensity target (see A6).
- **Adaptation:** VO₂ / lactate threshold / work capacity (intensity-dependent).
- **Discipline:** running, cycling, hyrox, functional, team, general.

## A4 · Tempo prescriptions

- **Definition:** the **4-digit tempo string** controlling time-under-tension per phase.
  Read for a squat (eccentric-first convention):
  1. **Eccentric** (lowering) seconds
  2. **Bottom pause** (stretched/isometric) seconds
  3. **Concentric** (lifting) seconds — **`X` = explosive/as-fast-as-possible**
  4. **Top pause** (shortened) seconds
- **Notation:** `3-1-1-0` (3 s down, 1 s pause, 1 s up, no top pause); `30X1` (3 s down,
  no bottom pause, explosive up, 1 s top pause); `@ 2010`. Hyphens or run-together digits
  are both common; `X` is the only non-numeric.
- **Minimal fields:** a single **`tempo: String?`** on the exercise (free string,
  validated against `\d[\dX]\d\d` loosely). One field covers all of it.
- **Adaptation:**
  - Long eccentric / bottom pause → eccentric tolerance, tendon loading, hypertrophy via TUT.
  - Pause reps → positional strength, removes stretch-shortening "bounce".
  - `X` concentric → rate-of-force-development / power.
- **Discipline:** strength, functional, hyrox; team (RFD via `X`); running/cycling
  (supplementary lifts only).
- **Load-math note:** tempo doesn't change volume math, but a `30X1` set at a given load
  is *harder* than `1010` — RPE captures that. Don't let e1RM treat a slow-tempo grind as
  a true max; the existing RPE ≤ 9 cap helps, but a long-tempo set is **not a valid e1RM
  input** (it understates capacity). Recommendation: **exclude sets with a non-default
  tempo from e1RM** (see A7 load-math table).

## A5 · Load modes

The single most important enum to add. Each row should declare **how `load` is
expressed**, because the logger, the % resolver, and the analytics all branch on it.

| `loadMode` | Meaning | Stored value | Resolves to absolute via |
| --- | --- | --- | --- |
| `absolute` | kg or lb | the number | unit pref (kg/lb) |
| `percent_1rm` | % of e1RM for that lift | 0–100+ | client's current e1RM (from `bestE1rmByExercise`) |
| `rpe` | target RPE (rate of perceived exertion) | 1–10 (0.5 steps) | load is athlete-selected; logged actual |
| `rir` | reps in reserve (= 10 − RPE, roughly) | 0–5 | same; RIR↔RPE map |
| `bodyweight_pct` | % of bodyweight (loaded carries, weighted dips) | 0–200 | `Client.bodyweight` |
| `bodyweight` | bodyweight-only | n/a | — |

- **Notation in practice:** `@ 80 kg`, `@ 80%`, `@ RPE 8`, `@ 2 RIR`, `@ BW+20%`, `BW`.
- **Unit note:** store a single canonical unit internally (kg, matching `loadKg`); display
  per client preference. Adding lb is a display concern, not a second column.
- **RPE/RIR source:** RPE-based autoregulation per Zourdos et al. 2016 (the validated
  resistance-training RPE/RIR scale). Cite it on the load-mode help text.

## A6 · Endurance / conditioning notation (non-strength disciplines, brief)

These don't need the per-set strength model; they need a **target + a measure**.

| Discipline | Prescription unit(s) | Minimal fields |
| --- | --- | --- |
| running | pace (min/km or /mi), distance (km), duration, HR zone (Z1–Z5), VDOT-derived paces | `targetPaceSecPerKm?`, `distanceM?`, `durationSec?`, `zone?` |
| cycling | %FTP, power (W), duration, HR zone, IF target | `targetPowerW?` or `targetFtpPct?`, `durationSec?`, `zone?` |
| hyrox | station time / pace per station, run splits | per-station `targetSec?`, `distanceM?` |
| general | duration, RPE, steps/aerobic minutes | `durationSec?`, RPE |

- **Zones** are a small enum (`Z1`…`Z5`); the % anchors differ by discipline (%FTP for
  bike, %HRmax/%threshold pace for run) — keep the zone label, resolve the anchor per
  discipline. Sources: Jack Daniels VDOT (running paces); Coggan/Allen FTP zones (cycling).
- **sRPE bridge:** for all of these, the analytics path of least resistance is
  `sRPE = sessionRPE × durationSec/60` (canon). That requires **`durationSec` on the log**
  — the one genuinely missing field today for endurance load to work at all.

---

## A7 · Recommended additive data model (minimal, non-breaking)

**Principle:** keep the flat row as the 70% fast path; add an *optional* per-set array and
a handful of row/group descriptors. Old rows (no array, `loadMode` defaults to `absolute`)
behave exactly as today — zero migration risk to existing analytics.

### A7.1 Row-level additions to `ProgramExercise` (and mirror on `WorkoutLog`)

```
scheme:     String  @default("straight")
            // straight | pyramid | drop | rest_pause | cluster
            // | top_backoff | wave | amrap | emom | for_time | interval | circuit
loadMode:   String  @default("absolute")   // see A5 enum
tempo:      String?                          // "30X1" | "3-1-1-0" | null
groupId:    String?                          // shared across superset/giant/circuit members
groupRole:  String?                          // "A1" | "A2" | … ; null for ungrouped
unilateral: Boolean @default(false)          // reps are per-side
sets:       Int?                             // now nullable — derived from setRows when present
```

`sets/reps/loadKg/rpe/restSec` stay for the straight-set fast path. When `setRows` is
present, it is authoritative and `sets` = `setRows.length`.

### A7.2 New child table: per-set rows (the core primitive)

```prisma
model ProgramSet {        // mirror: WorkoutSet on the log side
  id          String  @id @default(cuid())
  exerciseId  String                       // FK → ProgramExercise
  index       Int                          // set order, 0-based
  reps        Int?                         // null for time-based (AMRAP/EMOM/interval)
  loadKg      Float?                       // resolved or absolute; null for BW
  loadPct     Float?                       // when loadMode = percent_1rm / bodyweight_pct
  rpe         Float?
  rir         Float?
  restSec     Int?
  dropFromPrev Boolean @default(false)     // drop set / rest-pause continuation
  clusterSize  Int?                        // cluster intra-set size
  clusterRestSec Int?
  workSec      Int?                        // time-based work bout
  // exercise relation …
}
```

### A7.3 Optional group descriptor (only if circuits need round/time caps)

```prisma
model ProgramGroup {       // referenced by ProgramExercise.groupId
  id         String @id @default(cuid())
  blockId    String
  kind       String   // superset | giant | circuit
  rounds     Int?
  timeCapSec Int?
  subtype    String?  // antagonist | agonist | compound | pre_exhaust (supersets)
}
```

> If schema-surface must stay tiny for v1, **skip `ProgramGroup`** and store `groupId` as a
> shared opaque string + put `rounds`/`timeCapSec` in `notes` JSON. But the per-set table
> (`ProgramSet`) is not optional for any non-straight scheme.

### A7.4 v1 priority (the 20% coaches use weekly) vs nice-to-have

**Build for v1 (high-value, covers the vast majority of real prescriptions):**
1. `loadMode` enum + the `%1RM` and `RPE` resolvers (touches nearly every strength program).
2. `ProgramSet` per-set array → unlocks **top-set+back-off, pyramids, 12/10/8/6, drop sets**
   in one stroke.
3. `groupId`/`groupRole` supersets + interleaved logger rendering.
4. `tempo` string (one field, big coaching signal, trivial to add).
5. `durationSec` on the log + AMRAP/EMOM/for-time/interval `scheme` values (unlocks
   conditioning + endurance sRPE).

**Nice-to-have (defer):** wave loading (just data once per-set exists), cluster
intra-rest UI, circuit `rounds` descriptor, RIR-as-distinct-from-RPE (can map for now),
unilateral per-side rep doubling.

### A7.5 Impact on load math (the part that must not silently break)

Current invariant: `sessionLoad = sets × reps × loadKg`, summed per `WorkoutLog` row into
ACWR/monotony/strain; e1RM picks one best set.

| Scheme | Volume (`sessionLoad`) rule | e1RM input rule |
| --- | --- | --- |
| Straight | unchanged: `sets × reps × loadKg` | best set, RPE ≤ 9 (today's rule) |
| Pyramid / top-backoff / 12-10-8-6 | **Σ over `setRows`** of `reps_i × loadKg_i` | best *individual* set among rows (already per-set capable) |
| Drop set / rest-pause | Σ over rows incl. drops; **each drop counts** | exclude — fatigued/sub-max; not a clean e1RM |
| Cluster | Σ over rows | best cluster set is valid (quality reps) |
| Superset/giant/circuit | sum each member's volume independently; grouping changes *order/density*, not tonnage | per exercise as usual |
| Tempo (any) | unchanged tonnage | **exclude non-default tempo sets** from e1RM (understates max) |
| AMRAP / for-time / EMOM | volume from **logged** reps×load (outcome), not the plan | exclude (failure/conditioning) |
| Interval / endurance | use **sRPE** = `sessionRPE × durationMin`, not tonnage | n/a |

**Two concrete code consequences for `lib/analytics/`:**
- `sessionLoad()` should iterate `setRows` when present, else fall back to the flat triple.
  This keeps the function the single source of truth for volume — extend it, don't fork it.
- `bestE1rmByExercise()` already ranks per (load, reps) candidate; feed it the **expanded
  set rows** and add an exclusion filter for `scheme ∈ {drop, rest_pause, amrap, for_time,
  emom}` and `tempo != null/default`. Per CLAUDE.md §5 reuse rule: do **not** write a new
  e1RM path.
- **Monotony/strain** ride on `sessionLoad`, so once volume is correct per-scheme they are
  correct for free. No separate change.

---

# PART B — The "Invisible Adaptations" Library

A **static, curated, deterministic** lookup (never LLM-generated) mapping training intent →
a client-facing "why this matters." Purpose: motivate clients by naming the adaptation
behind effort that doesn't produce a visible pump (a heavy single, an easy run, a tempo
squat, a tendon-loading block).

### B0 · Shape for the engineer

A flat array an engineer drops into `lib/content/invisible-adaptations.ts` (client-safe —
**not** `server-only`; rendered on `/c/*`). Suggested type:

```ts
export interface AdaptationEntry {
  key: string;                 // stable slug; never reuse/repurpose
  match: {                     // any subset; resolver scores best match
    pattern?: string[];        // Squat|Hinge|Push|Pull|Carry|Core|Cardio
    scheme?: string[];         // straight|pyramid|drop|amrap|interval|…
    goal?: string[];           // hypertrophy|strength|power|endurance|conditioning|mobility|gpp
    repRange?: "low"|"moderate"|"high"|"isometric";  // ≤5 | 6–12 | 13+ | hold
    discipline?: string[];     // strength|running|cycling|hyrox|functional|team|general
    loadMode?: string[];
  };
  adaptation: string;          // short internal label of the physiological target
  clientCue: string;           // 1–2 sentences, calm, plain-English, no hype/shame
  caveat?: string;             // honest timeline / hedge, one line
  source: string;              // "Author Year" — required for any physiological claim
  confidence: "well-established" | "mixed" | "contested";
}
```

**Resolver rule (deterministic):** score each entry by number of matched `match` facets;
return the highest-scoring entry (ties → most specific = most facets defined). Always have
a `general-effort` fallback so the client never sees nothing. No randomness, no generation.

### B1 · Authoring rules (the brand guardrails)

- **Calm, honest, no hype.** "Builds the strength that lets you…" not "UNLOCK GAINS."
- **Never shame.** No "if you skip this you'll get injured." Frame as what the work *adds*.
- **No medical/diagnostic claims.** "Supports tendon resilience" not "prevents injury" /
  "fixes your knee."
- **Hedge contested science.** If the mechanism is debated (e.g. sarcoplasmic vs
  myofibrillar split, "muscle memory" specifics), say "researchers are still mapping…"
  and set `confidence`.
- **Cite or hedge every physiological claim** — the same "shows its work" ethos as the
  metric disclosures (`lib/analytics/disclosures.ts`).
- **Timelines are honesty, not discouragement.** "Tendons adapt over months, not weeks —
  this is a long game" is motivating *and* true.

### B2 · The library (≈34 entries)

> `confidence` legend: **WE** well-established · **MX** mixed · **CT** contested.
> Sources are primary where possible; review articles where the claim is a synthesis.

#### Hypertrophy & muscle

| key | adaptation | clientCue | caveat | source | conf |
| --- | --- | --- | --- | --- | --- |
| `hypertrophy-moderate-reps` | Myofibrillar hypertrophy | "Sets of about 6–12 reps near effort are the bread-and-butter of building muscle size and the strength that comes with it." | Visible change takes weeks; the muscle is adapting before the mirror shows it. | Schoenfeld 2010 | WE |
| `hypertrophy-high-reps-pump` | Metabolic stress / sarcoplasmic | "Higher-rep 'burn' sets add training volume and that deep pump — useful size work even when the weight is light." | The classic myofibrillar-vs-sarcoplasmic split is still debated; treat the 'pump' as one tool, not magic. | Schoenfeld 2013 | MX |
| `hypertrophy-volume-driver` | Dose-response of weekly volume | "More quality sets per week (to a point) tends to mean more muscle — consistency across weeks is doing the heavy lifting here." | Returns flatten and then reverse if recovery can't keep up. | Schoenfeld 2017 | WE |
| `lengthened-partials` | Hypertrophy at long muscle length | "Training a muscle in its stretched position can be a potent size stimulus — that's why the bottom of the range matters." | Newer finding; promising but still being replicated. | Schoenfeld 2020; Maeo 2021 | MX |
| `drop-set-efficiency` | Effective reps under fatigue | "Drop sets squeeze extra muscle-building reps into less time by pushing close to failure with lighter loads." | Time-efficient, not magically superior to straight sets matched for effort. | Schoenfeld 2017 | MX |
| `mind-muscle-finisher` | Metabolic stress, work capacity | "A high-rep finisher tops off the muscle's work for the day — light load, real stimulus." | A complement to your heavy work, not a replacement for it. | Schoenfeld 2013 | MX |

#### Maximal strength, neural drive, power, speed

| key | adaptation | clientCue | caveat | source | conf |
| --- | --- | --- | --- | --- | --- |
| `max-strength-heavy-single` | Neural drive / intramuscular coordination | "Heavy singles and doubles teach your nervous system to fire more of the muscle at once — you get stronger even when the muscle doesn't get bigger." | Much of early strength gain is neural; the number can climb without visible change. | Folland & Williams 2007 | WE |
| `strength-low-reps` | Maximal strength, ≤5 reps | "Low-rep, heavy work builds top-end strength — the foundation everything else is built on." | Demands good technique and full recovery between sessions. | ACSM 2009 | WE |
| `rfd-explosive-tempo` | Rate of force development | "Moving the bar as fast as you can (with control) trains how *quickly* you produce force — the basis of power and speed." | RFD is trainable but specific: fast intent matters more than the load here. | Aagaard 2002 | WE |
| `power-cluster` | Power with quality reps | "Short rests inside the set keep every rep fast and powerful instead of grinding — quality over grind." | Best for power/strength, not for chasing a pump. | Haff 2008 | MX |
| `sprint-speed` | Neuromuscular speed, stride power | "Sprint and jump work trains the fast, powerful end of your engine — the gear steady cardio never reaches." | High-intensity and high-skill; needs full recovery to be done well. | Haugen 2019 | WE |
| `pap-wave` | Post-activation potentiation | "A heavy primer can briefly 'wake up' the nervous system so the next set moves faster." | The effect is short-lived and individual — a tool, not a guarantee. | Tillin & Bishop 2009 | MX |
| `pause-rep-positional` | Positional strength | "Pausing in the hardest position removes the bounce and builds strength exactly where you're weakest." | It'll feel harder at the same weight — that's the point, not a setback. | Folland & Williams 2007 | MX |

#### Tendon, connective tissue, eccentric tolerance

| key | adaptation | clientCue | caveat | source | conf |
| --- | --- | --- | --- | --- | --- |
| `tendon-stiffness` | Tendon stiffness & CSA | "Slow, heavy and held loads gradually stiffen and thicken your tendons — the quiet adaptation that lets them transfer force and handle harder training later." | Tendons adapt slowly — over months, not weeks. This is a long game, and that's normal. | Bohm 2015 | WE |
| `tendon-isometric` | Tendon loading via isometrics | "Long isometric holds load the tendon steadily — a joint-friendly way to build resilience in the connective tissue." | Months-long timeline; supports resilience, not a cure for pain. | Bohm 2015; Rio 2015 | MX |
| `eccentric-tolerance` | Eccentric tissue tolerance | "Controlled lowering (the eccentric) builds the muscle's and tendon's tolerance to load — a big part of staying robust." | Expect more next-day soreness early on; it settles as you adapt (the 'repeated-bout effect'). | Hyldahl 2017 | WE |
| `tempo-eccentric-tut` | Time-under-tension, eccentric | "A slow lowering tempo keeps the muscle working longer per rep and loads the tendon — more stimulus from the same weight." | Slower tempo means lighter loads feel hard; judge by effort, not the number. | Schoenfeld 2015 | MX |
| `connective-prep` | Connective-tissue readiness | "Lighter prep work and full ranges get joints and connective tissue ready before heavier loads — laying track ahead of the train." | A gradual on-ramp; the benefit is in the consistency, not any single session. | Bohm 2015 | MX |

#### Motor learning, skill, "muscle memory"

| key | adaptation | clientCue | caveat | source | conf |
| --- | --- | --- | --- | --- | --- |
| `motor-learning-technique` | Motor learning / skill | "Repeating a lift with good form wires the movement pattern — it gets smoother and stronger because your brain and muscles are learning it." | Skill is built by reps over time; light technique work is never wasted. | Schmidt & Lee 2011 | WE |
| `muscle-memory-myonuclei` | Myonuclear retention ("muscle memory") | "Muscle you've built before tends to come back faster after a break — your body seems to keep some of the cellular 'scaffolding'." | The exact mechanism (myonuclei) is still debated in humans; the practical upside — faster return — is well observed. | Gundersen 2016; Snijders 2020 | MX |
| `skill-conditioning-pacing` | Pacing skill under fatigue | "Repeating a conditioning piece teaches your pacing — you learn to hold the right effort instead of blowing up early." | Pacing is a learned skill; early sessions are practice, not a verdict. | Foster 2017 | MX |

#### Work capacity, capillarisation, mitochondria, aerobic base

| key | adaptation | clientCue | caveat | source | conf |
| --- | --- | --- | --- | --- | --- |
| `aerobic-base-easy-run` | Mitochondrial density, aerobic base | "Easy runs build the engine — more mitochondria and capillaries — so harder efforts feel easier and you recover faster. It's the most important work that feels the least dramatic." | The gains are invisible and gradual; trust the easy days, they're not 'junk miles'. | Holloszy 1967; Seiler 2010 | WE |
| `capillarisation-zone2` | Capillary density, fat oxidation | "Steady, conversational-pace work grows the tiny blood vessels feeding your muscles — better fuel delivery and endurance." | Builds over weeks to months of consistent volume. | Holloszy 1967 | WE |
| `work-capacity-circuit` | General work capacity (GPP) | "Circuits and giant sets raise your overall work capacity — how much quality work you can do and recover from." | A base that makes the rest of your training possible; not the same as max strength. | Plisk 2003 | MX |
| `conditioning-amrap` | Cardiovascular + muscular endurance | "AMRAP pieces push your heart, lungs and muscles to keep producing under fatigue — your conditioning ceiling rises." | Score will swing with sleep and stress; one off day isn't a trend. | Buchheit & Laursen 2013 | WE |
| `hiit-vo2` | VO₂max / aerobic power | "Hard intervals stretch the top of your aerobic engine — the size of the gear you can hold when it really matters." | High cost to recovery; effective in small, well-spaced doses. | Buchheit & Laursen 2013 | WE |

#### Lactate / threshold, endurance specifics

| key | adaptation | clientCue | caveat | source | conf |
| --- | --- | --- | --- | --- | --- |
| `lactate-threshold-tempo` | Lactate threshold | "Tempo/threshold work raises the pace you can hold before fatigue piles up — you go faster at the same effort." | Improvements show over weeks; one session won't move the needle. | Seiler 2010 | WE |
| `ftp-sweetspot` | Functional threshold power | "Sustained efforts near your threshold lift the power you can hold for the long haul — the heart of cycling fitness." | FTP is a moving target; expect step changes, not daily gains. | Allen & Coggan 2010 | MX |
| `vdot-quality` | Running economy / VDOT | "Quality running at the right paces nudges your whole fitness profile up — you cover more ground for the same effort." | VDOT is a model/estimate, not a verdict on a single run. | Daniels 2013 | MX |
| `easy-recovery-adaptation` | Recovery / supercompensation | "Easy and rest days are when the adaptation actually happens — the hard work only counts if you absorb it." | More isn't always better; recovery is part of the training, not time off from it. | Seiler 2010 | WE |

#### Mobility / ROM & bone

| key | adaptation | clientCue | caveat | source | conf |
| --- | --- | --- | --- | --- | --- |
| `mobility-full-rom` | Range of motion, strength at length | "Training through a full range builds strength *and* usable mobility at the same time — you own the positions you train." | Loaded full-range work tends to beat passive stretching for lasting change. | Morton 2011 | MX |
| `bone-mineral-density` | Bone mineral density | "Lifting heavy and impact work signal your bones to stay dense and strong — one of the best long-term investments you can make." | Bone responds slowly, over months to years; the payoff is in the decades. | Wolff's law; Beck 2017 | WE |
| `hyrox-station-strength-endurance` | Strength-endurance (sport-specific) | "Station work like sled and wall-balls builds strength you can repeat under fatigue — exactly what race day demands." | Specific to the demand; pace it so form holds when you're tired. | Schoenfeld 2017 | MX |
| `general-longevity-consistency` | Adherence / dose-response | "Showing up regularly — even moderate sessions — is the single biggest driver of long-term health and capability." | The best program is the one you keep doing; consistency beats intensity over years. | Warburton 2006 | WE |
| `general-effort` *(fallback)* | Non-specific training effect | "Every honest session adds up — strength, conditioning and resilience are built from consistent, repeated effort." | — | (general) | WE |

> Engineer note: `general-effort` is the mandatory fallback the resolver returns when no
> facets match, so a client cue is never empty.

### B3 · Where it plugs in

- **Client session view (`/c/today`)** and the **workout receipt**: under an exercise or
  block, show the resolved `clientCue` ("Why this matters"). One line, calm, dismissible.
- **Disclosure parity:** mirror the tone of `lib/analytics/disclosures.ts` — show the
  source, hedge the contested ones.
- **Never** on coach surfaces as gospel and **never** auto-generated. It's a curated
  lookup; treat it like the disclosures table.

---

## C · The 5 highest-leverage things to build first (across A + B)

1. **`loadMode` enum + the `%1RM` and `RPE` resolvers.** Touches nearly every strength
   prescription and is the prerequisite for honest "intended intensity" (pillar P5).
   Reuses `bestE1rmByExercise` for the % anchor — no new math.
2. **`ProgramSet` per-set array** (+ make `sessionLoad` iterate it). One primitive unlocks
   top-set+back-off, pyramids, 12/10/8/6, and drop sets, *and* keeps volume math correct.
3. **`groupId`/`groupRole` supersets with interleaved logger rendering.** The most-used
   grouping; the logger UX change is the real work, the data is two fields.
4. **`tempo` string field.** One nullable column, large coaching signal; wire the e1RM
   exclusion for non-default tempo so a slow grind doesn't deflate the strength number.
5. **The Invisible-Adaptations library + deterministic resolver** as a `lib/content`
   module, surfaced on the client session view. High motivational leverage, zero schema
   cost, fully deterministic.

(Honorable mention, needed for endurance disciplines to work at all: **`durationSec` on
the log** + AMRAP/EMOM/interval `scheme` values → enables sRPE load.)

## D · Top risks & cautions

- **Over-claiming physiology.** The biggest brand risk. Tendon/“muscle memory”/sarcoplasmic
  claims are partly contested — the `confidence` field and hedged copy exist precisely to
  stop a confident-but-wrong cue. Review every `WE` claim against its source before ship.
- **Builder clutter.** Exposing all 11 schemes + per-set + tempo + load mode at once will
  drown the 70% straight-set case. Default to straight sets; reveal advanced schemes
  progressively. Ship the v1 five, hide the rest behind an "advanced" affordance.
- **Silent load-math drift.** If `sessionLoad` isn't taught about `setRows`, a pyramid or
  drop set will mis-count volume → wrong ACWR/monotony/strain with no error. Extend the
  *one* `sessionLoad` function; add a unit test per scheme in the table above.
- **e1RM contamination.** Feeding drop-set/AMRAP/slow-tempo sets into e1RM inflates or
  deflates the strength number. Enforce the exclusion filter; it's a correctness issue, not
  cosmetic.
- **Schema sprawl vs §2.6.** Every field here is a `prisma/schema.prisma` change requiring
  user approval **and** a `docs/v1/06_DATA_MODEL.md` update. Land it as one reviewed brief
  (per CLAUDE.md §10), not piecemeal. Prefer the additive/nullable path so existing rows
  and analytics are untouched.
- **Client-cue resolver must be deterministic and total.** No randomness, always returns
  (fallback guaranteed), client-safe module (not `server-only`), never an LLM call.
- **Scope creep into excluded territory.** Endurance zones tempt HR/wearable ingestion and
  pace tempts auto-import — both are house-rule exclusions. Keep zones/paces as
  coach-entered targets only; flag any wearable/nutrition adjacency to the PM.
