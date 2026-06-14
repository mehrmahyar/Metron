# Modular "Why this matters" — benefit-chip system

Status: proposed (design spec). Owner: product design. Implements: client-facing
purpose presentation on `/c/*` (workout logger). Replaces the prose in
`components/session-purpose.tsx` and `components/exercise-purpose.tsx`.

---

## 0 · The problem, stated plainly

Today the "why this matters" surface is **prose**. A client mid-session reads:

> "Sets of about 6–12 reps near effort are the bread-and-butter of building
> muscle size and the strength that comes with it."

That is a good *sentence* and a bad *UI element*. It does not scan, it repeats
ideas the client already half-knows, and it makes the invisible-adaptation
insight (tendons / motor-learning / aerobic base aren't visible — the effort
still counts) something you have to *read for* rather than *see*.

The fix is to **promote the noun, demote the sentence**. Each library entry
already carries an `adaptation` noun phrase ("Tendon stiffness & CSA", "Neural
drive / intramuscular coordination", "Mitochondrial density, aerobic base").
Those phrases are semi-technical and there are 36 of them. We collapse all 36
into a **small, plain, motivating set of benefit categories**, render each as a
compact **icon + 1–2-word chip**, and keep the sentence only inside a tap-to-open
short detail. The session shows *what today builds* at a glance; the exercise
shows *one* primary benefit inline and the honest "why + timescale + source"
only on demand.

The restraint benchmark is `components/workout-receipt.tsx`: one calm tint
panel, no badges, no risk-red, no hype, one clear affordance. This spec stays
inside that posture.

---

## 1 · Benefit-category taxonomy (the core deliverable)

Ten client-facing categories. Every one of the 36 library `adaptation` strings
maps to exactly one. Labels are plain and motivating; none are discipline-locked
(a chip reads the same for a runner or a lifter — the *mapping* is what's
discipline-aware, via the resolver that already runs).

**Every value below is an existing token or an existing `lib/icons.tsx` icon.**
No new tokens. No new icons. No emoji (see §5 for why and the one place it was
tempting). All tints are the four-tone status palette + accent + the two
calm neutrals — *not* the discipline hues (per design system: discipline color
is identity, never used inside content like this).

| # | Category (chip label) | Icon (`lib/icons.tsx`) | Tint pair (bg / ink) | "What it means" one-liner (used in short detail) |
|---|---|---|---|---|
| 1 | **Muscle size** | `IcDumbbell` | `--good-soft` / `--good-ink` | Building the muscle itself — size, and the strength that rides along with it. |
| 2 | **Strength** | `IcTrophy` | `--accent-soft` / `--accent-ink` | Top-end force — the foundation the rest of your training is built on. |
| 3 | **Power & speed** | `IcActivity` | `--warn-soft` / `--warn-ink` | How *fast* you produce force — the explosive gear steady work never reaches. |
| 4 | **Injury-proofing** | `IcGrip` | `--info-soft` / `--info-ink` | Tendons, connective tissue and load tolerance — the quiet work that keeps you robust. |
| 5 | **Engine** | `IcActivity` | `--info-soft` / `--info-ink` | Your aerobic base and work capacity — harder efforts feel easier, you recover faster. |
| 6 | **Skill & control** | `IcTarget` | `--accent-soft` / `--accent-ink` | Wiring the movement so it gets smoother, more efficient, more *yours*. |
| 7 | **Mobility** | `IcRefresh` | `--accent-soft` / `--accent-ink` | Usable range — strength in the positions you actually train through. |
| 8 | **Bone strength** | `IcGrip` | `--info-soft` / `--info-ink` | Signalling your bones to stay dense and strong — a decades-long investment. |
| 9 | **Recovery** | `IcClock` | `--bg-inset` / `--fg-secondary` | Easy and rest days are *when* the adaptation actually happens. |
| 10 | **Consistency** | `IcCheck` | `--bg-inset` / `--fg-secondary` | Showing up, repeated — the single biggest driver of long-term results. |

Notes on the choices:

- **Icons are reused, not unique.** We only have a Lucide-style line set; there
  is no muscle / bone / lung / shield glyph. Rather than ship a weak literal
  ("Bone strength" has no bone icon), categories share a small set of *honest*
  metaphors. `IcActivity` (the EKG/activity line) doubles for **Power & speed**
  and **Engine** because both are "output over time" ideas; they are
  distinguished by **label + tint**, never by icon alone (color is never the
  only signal — see §6 accessibility). `IcGrip` (the six-dot grip pattern) reads
  as "structure / what holds you together," which carries **Injury-proofing**
  and **Bone strength**. This collision is acceptable *because the chip always
  shows its word*; the icon is reinforcement, not the message.
- **Tint discipline.** Categories that are "the main event" (Strength, Skill,
  Mobility) wear `--accent-soft`. "Be-careful-this-is-a-long-game / support"
  categories (Injury-proofing, Engine, Bone) wear the calm `--info-soft` —
  informational, not alarming. **Muscle size** gets `--good-soft` (the one
  visibly-rewarding category). **Power & speed** gets `--warn-soft` purely as a
  warm/energetic hue — *not* as a warning; it reads as "spicy / high-intent,"
  and because risk-red (`--risk`) is reserved and never appears here, there is no
  nag. Process categories (Recovery, Consistency) wear neutral `--bg-inset` so
  they recede — they're true but they shouldn't shout.

### 1.1 Exact `adaptation → category` mapping (all 36 entries)

Engineers: build this as a frozen lookup keyed by the library `key` (stable),
**not** by the `adaptation` string (display copy, may be reworded). The `key`
column is the join key; the `adaptation` column is shown only for traceability.

| Library `key` | `adaptation` (current) | → Category |
|---|---|---|
| `hypertrophy-moderate-reps` | Myofibrillar hypertrophy | **Muscle size** |
| `hypertrophy-high-reps-pump` | Metabolic stress / sarcoplasmic | **Muscle size** |
| `hypertrophy-volume-driver` | Dose-response of weekly volume | **Muscle size** |
| `lengthened-partials` | Hypertrophy at long muscle length | **Muscle size** |
| `drop-set-efficiency` | Effective reps under fatigue | **Muscle size** |
| `mind-muscle-finisher` | Metabolic stress, work capacity | **Muscle size** |
| `max-strength-heavy-single` | Neural drive / intramuscular coordination | **Strength** |
| `strength-low-reps` | Maximal strength, ≤5 reps | **Strength** |
| `pause-rep-positional` | Positional strength | **Strength** |
| `pap-wave` | Post-activation potentiation | **Strength** |
| `rfd-explosive-tempo` | Rate of force development | **Power & speed** |
| `power-cluster` | Power with quality reps | **Power & speed** |
| `sprint-speed` | Neuromuscular speed, stride power | **Power & speed** |
| `tendon-stiffness` | Tendon stiffness & CSA | **Injury-proofing** |
| `tendon-isometric` | Tendon loading via isometrics | **Injury-proofing** |
| `eccentric-tolerance` | Eccentric tissue tolerance | **Injury-proofing** |
| `tempo-eccentric-tut` | Time-under-tension, eccentric | **Injury-proofing** |
| `connective-prep` | Connective-tissue readiness | **Injury-proofing** |
| `carry-loaded` | Trunk stability, grip, structural load tolerance | **Injury-proofing** |
| `core-bracing` | Trunk bracing & anti-movement stability | **Injury-proofing** |
| `motor-learning-technique` | Motor learning / skill | **Skill & control** |
| `muscle-memory-myonuclei` | Myonuclear retention ('muscle memory') | **Skill & control** |
| `skill-conditioning-pacing` | Pacing skill under fatigue | **Skill & control** |
| `aerobic-base-easy-run` | Mitochondrial density, aerobic base | **Engine** |
| `capillarisation-zone2` | Capillary density, fat oxidation | **Engine** |
| `work-capacity-circuit` | General work capacity (GPP) | **Engine** |
| `conditioning-amrap` | Cardiovascular + muscular endurance | **Engine** |
| `hiit-vo2` | VO₂max / aerobic power | **Engine** |
| `lactate-threshold-tempo` | Lactate threshold | **Engine** |
| `ftp-sweetspot` | Functional threshold power | **Engine** |
| `vdot-quality` | Running economy / VDOT | **Engine** |
| `hyrox-station-strength-endurance` | Strength-endurance (sport-specific) | **Engine** |
| `mobility-full-rom` | Range of motion, strength at length | **Mobility** |
| `bone-mineral-density` | Bone mineral density | **Bone strength** |
| `easy-recovery-adaptation` | Recovery / supercompensation | **Recovery** |
| `general-longevity-consistency` | Adherence / dose-response | **Consistency** |
| `general-effort` *(fallback)* | Non-specific training effect | **Consistency** *(but see §3 — the fallback is suppressed in chips, surfaced only in the no-coach reassurance line)* |

That is all 36 entries + the fallback. The mapping is total: every current and
future-resolvable note lands in a category. (When a new library entry is added,
the only required follow-up is one row here — flag `canon-curator` if the
category set itself ever grows.)

### 1.2 Why these ten (and the "invisible" framing baked in)

The user's core ask is that **work with no visible payoff still feels earned**.
The taxonomy encodes that directly: of the ten categories, six are *invisible by
nature* — Strength (early gains are neural), Power & speed, Injury-proofing,
Engine, Skill & control, Bone strength. Only **Muscle size** pays off in the
mirror. So when a client's session resolves to, say, an Injury-proofing + Engine
day, the chips themselves are the reassurance: "today built your tendons and your
engine" is legible at a glance, and the short detail closes it with the honest
timescale ("adapts over months — that's normal"). We are not adding a separate
"don't worry, it counts" module; the categories *are* the message, and the
timescale caveat (§4) does the reassuring in one short line.

---

## 2 · Component anatomy

### 2.1 `BenefitChip` (the one new primitive)

A single, dumb, presentational pill. No state. Two sizes via a `size` prop.

```
[◦ icon]  Label
```

**Props**

| Prop | Type | Notes |
|---|---|---|
| `category` | `BenefitCategoryKey` | drives icon + tint + label from the lookup |
| `size` | `"sm" \| "md"` | `sm` = inline-on-card; `md` = session row |
| `as` | `"span" \| "button"` | `button` only when it opens the exercise detail (then it needs `aria-expanded` / `aria-controls`, wired by the parent) |

**Visual spec** (tokens only — mirrors the existing pill in `session-purpose.tsx`
but adds the icon + tint):

- shape: `display:inline-flex; align-items:center; gap:5px (sm) / 6px (md)`
- padding: `3px 9px` (sm) · `5px 11px` (md)
- radius: `var(--r-pill)`
- background: the category's **bg** token (e.g. `--accent-soft`)
- color: the category's **ink** token (e.g. `--accent-ink`)
- border: `1px solid transparent` (the tint carries the edge; on the neutral
  `--bg-inset` categories use `1px solid var(--border-subtle)` so they don't
  float)
- icon: the category `Ic*` at `size={12}` (sm) / `14` (md), `currentColor` (so it
  inherits the ink token automatically), `flex-shrink:0`
- label: `font-size 11 (sm) / 12 (md)`, `font-weight 600`, `letter-spacing 0`,
  `white-space:nowrap`
- when `as="button"`: add `cursor:pointer; font-family:inherit; border:none`
  (keep the tint bg), and the parent supplies the chevron + a11y wiring; min
  hit target handled at the row level (see §6).

The chip is intentionally close to the receipt's material: tinted, soft,
silent. It never animates on its own.

### 2.2 SESSION — "What today builds" (replaces `session-purpose.tsx` body)

A single calm tint panel (keep the existing `--bg-tint` card — it already
matches the receipt family). Top to bottom:

```
┌─────────────────────────────────────────────┐   ← --bg-tint, --r-lg, --border-subtle
│  WHAT TODAY BUILDS                            │   ← eyebrow, 10.5/600, --accent-ink
│  Heavy top sets, then a controlled tempo      │   ← coach focus line (only if present)
│                                               │
│  [🏋 Muscle size] [🛡 Injury-proofing] [⚙ Engine] │   ← BenefitChip md, row, wrap
└─────────────────────────────────────────────┘
```

Behavior:

- **Eyebrow** is always `What today builds` (drop the current "Why today" /
  "What today builds" fork — the chips read as "builds" regardless of source).
- **Coach focus line** (`ProgramBlock.focus`): if present, it leads as **one
  short line** directly under the eyebrow — *their voice* — `font-size 13.5`,
  `--fg-primary`, `font-weight 500`, `line-height 1.45`. It is a *cue*, not a
  paragraph; render it verbatim (coach owns the words). No "Why today" synthesized
  prose anymore — see §3 for what replaces it when there's no focus.
- **Chip row**: the session's **top 2–4 distinct benefit categories**, computed
  by resolving each exercise (already done in `notesFor`), mapping each note's
  `key` → category, and ranking by **frequency, then first-appearance** (reuse
  the existing `buildChips` ranking, swap the output from `chipLabel` strings to
  category keys; dedupe by category, not by note key — two different hypertrophy
  notes both collapse to one **Muscle size** chip, which is the whole point).
  - Cap at **4** (was 3); the chips are now scannable enough that 4 is fine on a
    390px screen and a mixed session (e.g. strength + accessory + conditioning)
    genuinely earns four.
  - Suppress the `general-effort` fallback from the row (as today). If *every*
    exercise resolves to fallback, show **zero chips** and fall back to the §3
    reassurance line as the body.
- **No sentence in the session panel by default.** The dominant-note
  `clientCue` prose (`synthesizedLine`) is **removed** from the session surface.
  "What today builds → three chips" is the entire at-a-glance answer. (The prose
  still lives, per-exercise, behind the tap in §2.3 — so it's not lost, just
  relocated to where a curious client asks for it.)

Mobile vs desktop: identical. The panel is already full-width inside the logger
column; chips wrap. On desktop (logger renders in the same narrow column inside
`app-shell-screen`) nothing changes — this surface is phone-shaped either way.

### 2.3 EXERCISE — primary chip inline + tap-to-open short detail (replaces `exercise-purpose.tsx`)

The collapsed state today is a full-width tinted button with `"Why this"` +
an ellipsized adaptation phrase + chevron. Replace the ellipsized phrase with
**one `BenefitChip` (sm)** — the exercise's single primary category.

**Collapsed (default):**

```
  Why this   [🛡 Injury-proofing]                          ⌄
  ─────────────────────────────────────────────────────────
```

- Container: the existing full-width `--bg-tint` button, `--r-sm`, `7px 10px`.
- Left: eyebrow. If a **coach `purpose`** exists → `Why · Coach`
  (`--accent-ink`, 11/600), and the coach's cue becomes the inline summary text
  (their voice leads, exactly as today) **with the BenefitChip sitting to its
  right** so the category is still visible at a glance:
  `Why · Coach  "Stay tight out of the hole"  [🛡 Injury-proofing]  ⌄`
  (the cue ellipsizes; the chip never does — chip is `flex-shrink:0`).
- If **no coach purpose** → eyebrow `Why this`, and the single `BenefitChip`
  *is* the summary (no ellipsized noun phrase anymore). Much cleaner.
- Right: the existing chevron (`IcChevD`, rotates on open).
- The whole row stays one tap target.

**Expanded (tap) — the SHORT, modular detail (NOT a paragraph):**

A small bordered card (`borderLeft: 2px solid var(--accent)`, `--bg-tint`,
`--r-sm`) — same shell as today — but its *contents* become three short, labeled
rows instead of stacked prose:

```
┌╴────────────────────────────────────────────╴
│ FROM YOUR COACH            (only if coach purpose)
│ Stay tight out of the hole — no bounce.
│
│ [🛡 Injury-proofing]
│ Builds tendon + tissue tolerance to load.     ← the category one-liner (§1) OR
│                                                  the note's clientCue, trimmed (see below)
│ ⏱ Adapts over months — that's normal.         ← timescale caveat, with IcClock
│
│ — Tendon stiffness & CSA · Bohm 2015          ← source line (unchanged style)
└╴────────────────────────────────────────────╴
```

Row by row:

1. **`From your coach`** block — unchanged from today; only renders when
   `coachPurpose` is present. Coach voice first, always.
2. **The benefit chip, repeated** at the top of the "why it works" block (so the
   expanded card re-states what you tapped), followed by **one short why-line**.
   - Default the why-line to the **category one-liner** from §1 (it's already
     short and plain — e.g. "Builds tendon + tissue tolerance to load").
   - Keep the richer library `clientCue` available but **trimmed to its first
     sentence** for clients who want a touch more — engineering choice: show the
     category one-liner as the headline why, and *optionally* the first sentence
     of `clientCue` below it in `--fg-secondary` if it adds something the
     one-liner doesn't. Do **not** render the full multi-sentence `clientCue`.
     The whole point is to kill the paragraph.
3. **Timescale caveat** — the honest one-liner, prefixed with `IcClock` (size
   12, `--fg-tertiary`). Source it from the note's existing `caveat` field,
   **trimmed to its first clause/sentence** (the caveats are already written as
   "adapts slowly — over months, not weeks" etc.). This is the
   invisible-adaptation reassurance, delivered in one modular line with an icon,
   not buried in prose. If `caveat` is empty (only the fallback), omit the row.
   - Tone guard: caveats stay *honest, not discouraging* — render verbatim
     (trimmed), never reworded into hype. The library already enforces this.
4. **Source line** — unchanged: `{adaptation} · {source}`, 11px,
   `--fg-tertiary`. We keep the *technical* `adaptation` here (not the friendly
   category) because this line is the "shows its work" citation — the same
   contract as the ACWR disclosure. The friendly label lives in the chip; the
   precise term lives in the citation. Both true, each in its place.

**Confidence hedging:** the library flags `confidence` (well-established /
mixed / contested). Mirror it *quietly* — for `mixed` / `contested` notes,
prefix the source line with a soft `~` or the word `Emerging:` is **too loud**;
instead keep the existing behavior (the caveat copy already hedges contested
mechanisms) and do nothing visual. (Flag: if design later wants a confidence
tell, the right move is a one-word muted prefix on the source line, not a
colored badge — but that's out of scope here.)

---

## 3 · The "invisible adaptation + timescale" insight, kept short

This is the user's central requirement, so it gets its own treatment — but
modular, not prose.

Two delivery points, both already in the anatomy above:

1. **At the session level**, when there is **no coach focus and chips exist**:
   the chips alone carry it (six of ten categories are invisible-by-nature, §1.2).
   No extra line needed.
2. **At the session level**, when there is **no coach focus AND no specific
   chips** (everything resolved to fallback — rare, e.g. a freeform/unknown
   session): replace the removed `synthesizedLine` prose with **one fixed short
   reassurance line** (no chips):
   > *Every honest session adds up — the work counts even when you can't see it
   > yet.*
   `font-size 13.5`, `--fg-primary`, weight 500. This is the *only* place the
   general "it counts" sentence survives, and it's a single line.
3. **At the exercise level**, the **timescale caveat row** (§2.3 row 3, with
   `IcClock`) is the per-exercise version of the same reassurance — "adapts over
   months — that's normal." One line, one icon, on demand.

That's the whole insight: visible in the category names, reinforced once at the
session edge case, and closed honestly per-exercise behind a tap. Nowhere does
it become a paragraph.

---

## 4 · Copy register (matches the receipt + design-system tone)

- Eyebrows: `What today builds`, `Why this`, `Why · Coach`, `From your coach`.
  Sentence case, calm, no exclamation.
- Category labels: 1–2 words, plain, motivating, never clinical ("Engine," not
  "Aerobic power"; "Injury-proofing," not "Connective-tissue resilience").
- One-liners (§1) and caveats: declarative, honest, no hype, no shame, no
  medical claims ("supports," "builds," "signals" — never "prevents,"
  "cures"). This is already the library's contract; we inherit it.
- The source line stays the citation register ("Tendon stiffness & CSA · Bohm
  2015") — that's deliberately the *un*-friendly, evidence voice, and it's the
  one place that's fine.

No risk-red anywhere on this surface. No countdowns, no streaks, no "don't break
the chain." The receipt sets the ceiling for celebration (a single calm hero
line); the purpose chips sit *below* even that — they explain, they don't cheer.

---

## 5 · Emoji vs SVG (recommendation: SVG, no new deps, no emoji)

**Recommendation: use the existing `lib/icons.tsx` SVG set. Do not introduce
emoji, and do not add an icon dependency.**

Reasoning:

- **Zero-dep is a hard rule** (CLAUDE.md §2.4 / engineering standards). Emoji
  technically add no dependency, but they fail the brand: emoji render
  differently per-OS (Apple vs Android vs Windows), they don't inherit
  `currentColor`, they can't take the category ink token, and they read as
  *playful* — the opposite of the calm/evidence posture. A teal-ink `IcGrip`
  inside an `--info-soft` pill is on-brand; a 🛡 is not.
- The existing set covers all ten categories *honestly enough* with reuse (§1).
  The one genuinely weak mapping is **Bone strength** (no bone glyph; we use
  `IcGrip` as "structure"). This is the single place emoji would be *tempting*
  (🦴 is unambiguous). **Still recommend against it** for the consistency
  reasons above — and Bone strength is a rare category (one library entry,
  `bone-mineral-density`), so the weak metaphor is low-traffic. If design feels
  strongly, the *correct* fix is a new SVG `IcBone` added to `lib/icons.tsx`
  (one component, still zero-dep), **not** an emoji. Flagging that as the only
  potential icon addition; it is optional and not required to ship this.
- No new tokens are required at all. Every tint is an existing status/accent/
  neutral token. **Flag:** if, after build, the shared-icon collisions
  (`IcActivity` for both Power and Engine; `IcGrip` for both Injury-proofing and
  Bone) test poorly, the cheapest on-brand remedy is **one** new SVG icon to
  split the worst pair — propose `IcBone` and/or a distinct "engine/gauge" glyph
  then, via `canon-curator` + `lib/icons.tsx`. Do not reach for emoji or a
  library.

---

## 6 · Accessibility

- **Never color-only.** Every chip shows its **word** plus its icon; tint is the
  third, redundant signal. The two icon collisions (§1) are disambiguated by
  label, satisfying "no color-only / no icon-only state."
- **Contrast.** All ten ink-on-tint pairs are the project's existing
  status/accent ink tokens on their matched soft backgrounds (e.g.
  `--accent-ink #0E433E` on `--accent-soft #DCEFEC`; `--info-ink #1B4894` on
  `--info-soft #E5EDFB`) — these already pass 4.5:1 in the shipped pillar/badge
  system. The neutral pair (`--fg-secondary #62626C` on `--bg-inset #F1F0EA`)
  also passes for the 11–12px weight-600 text. No new color math needed.
- **Hit target.** The exercise collapsed row is the tap target and is already
  full-width × ~30px tall padding; bump its vertical padding so the *row* is
  ≥44px on mobile (the chip itself stays visually small but the button's
  hit-area meets target). Session chips are non-interactive `span`s (no target
  rule needed).
- **Disclosure semantics.** Keep the existing `aria-expanded` / `aria-controls`
  on the exercise button; when the `BenefitChip` is rendered `as="button"` it
  must *not* introduce a nested interactive — keep the chip a `span` inside the
  one real `<button>` (the row), so there's a single tab stop. (i.e. on the
  exercise card the chip is decorative-`span`; the *row* is the button.)
- **Focus ring.** Inherits the global `:focus-visible` (2px accent outline) on
  the row button — unchanged.
- **Reduced motion.** Chevron rotation already respects the global
  reduced-motion guard; chips don't animate.

---

## 7 · Build order (for `frontend-engineer`)

Strictly additive then swap; no schema, no API, no analytics-engine change. The
resolver (`resolveAdaptation`) and its inputs stay exactly as-is — we only
re-present its output.

1. **Benefit lookup** — new file `lib/content/benefit-categories.ts`
   (client-safe, like `adaptations.ts`; *not* `server-only`).
   - Export `type BenefitCategoryKey` (the 10 keys: `muscle | strength | power |
     injury | engine | skill | mobility | bone | recovery | consistency`).
   - Export `BENEFIT_CATEGORIES: Record<BenefitCategoryKey, { label, icon,
     bgToken, inkToken, borderToken?, meaning }>` — `icon` is the imported `Ic*`
     component reference, the rest are token *strings* (e.g. `"var(--good-soft)"`)
     and the one-liner copy from §1.
   - Export `ADAPTATION_KEY_TO_CATEGORY: Record<string, BenefitCategoryKey>` —
     the §1.1 table, keyed by library `key`.
   - Export a total helper `categoryForKey(noteKey: string):
     BenefitCategoryKey | null` — returns the mapped category, or `null` for
     `general-effort` (so callers can suppress the fallback from chips). Keep it
     pure + total (mirror the resolver's discipline).
   - **Replaces:** the ad-hoc `chipLabel` / `shortAdaptation` string-slicing in
     both current components (delete those helpers).

2. **`BenefitChip`** — new file `components/benefit-chip.tsx` (`"use client"`
   only if it must be; it's pure presentational so it can be a server component,
   but it lives beside client components — keep it a plain component, no
   `"use client"` needed unless TS complains about the icon import).
   - Props per §2.1. Reads `BENEFIT_CATEGORIES[category]`. Tokens only.
   - **Replaces:** the inline `<span>` pill markup in `session-purpose.tsx` and
     the ellipsized-noun summary in `exercise-purpose.tsx`.

3. **Rewire `components/session-purpose.tsx`** (§2.2).
   - Keep `notesFor` (unchanged). Replace `buildChips` to output **category
     keys** (map each note `key` → category via `categoryForKey`, drop nulls,
     dedupe by category, rank by frequency then first-seen, cap 4).
   - Delete `synthesizedLine` and the `chipLabel` helper.
   - Render: eyebrow (`What today builds`) → coach `focus` line (if present) →
     `BenefitChip[]` row (md). If no focus and no chips → the §3 fixed
     reassurance line, no chips.
   - **Replaces:** the synthesized prose line + plain pills.

4. **Rewire `components/exercise-purpose.tsx`** (§2.3).
   - Keep the resolver call + `hasCurated` gate (unchanged).
   - Collapsed: eyebrow + (coach cue text *or* nothing) + **`BenefitChip` (sm,
     decorative span)** + chevron, all inside the single `<button>` row. Bump row
     padding to meet the 44px target.
   - Expanded: the three labeled rows (coach block → chip + category one-liner
     [+ optional trimmed first sentence of `clientCue`] → `IcClock` + trimmed
     `caveat` → source line). Use `categoryForKey(note.key)` for the chip + the
     one-liner.
   - Delete `shortAdaptation`.
   - **Replaces:** the ellipsized-noun collapsed summary + the stacked
     multi-sentence prose in the expanded panel.

5. **No changes** to `workout-logger.tsx` call sites — both components keep their
   current props (`focus/disciplineId/exercises` and
   `coachPurpose/exerciseName/scheme/reps/repsMax/loadMode/disciplineId`). The
   swap is internal to the two components + the two new files. This keeps the
   blast radius tiny and the diff reviewable.

6. **Verify:** `npm run typecheck`; open `/c/workout` on a seeded session and
   confirm (a) session shows ≤4 distinct category chips, (b) an exercise shows
   one inline chip and a short three-row detail on tap, (c) a coach-`purpose`
   exercise leads with coach voice + chip beside it, (d) no console errors, (e)
   chips inherit ink color (icon + label same tone), (f) the exercise row tap
   target is ≥44px on a 390px viewport.

### What each new/changed file replaces — at a glance

| File | New / Changed | Replaces |
|---|---|---|
| `lib/content/benefit-categories.ts` | **new** | the `chipLabel` + `shortAdaptation` string-slicing in both components |
| `components/benefit-chip.tsx` | **new** | inline pill `<span>` in session; ellipsized-noun summary in exercise |
| `components/session-purpose.tsx` | changed | synthesized prose line → chip row; plain pills → `BenefitChip` |
| `components/exercise-purpose.tsx` | changed | ellipsized collapsed noun + stacked prose → inline chip + 3-row modular detail |
| `lib/content/adaptations.ts` | **untouched** | — (resolver + entries unchanged; we only re-present `key`/`caveat`/`source`) |

### Out of scope (do not touch)
- `lib/content/adaptations.ts` entries, the resolver, or its facets.
- Schema, API routes, analytics engine.
- The coach surface (this is `/c/*` only).
- Adding `IcBone` or any new icon/token — *flagged as optional* in §5, not part
  of this build unless design explicitly approves after seeing the shared-icon
  result.
