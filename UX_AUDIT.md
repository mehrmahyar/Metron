# Metron — UI/UX Audit & Calmness Roadmap

*An audit from a senior product designer's chair. The goal is not to redesign — it's to identify exactly where the platform creates cognitive friction and how to relieve it without losing any of the analytical density that makes Metron useful.*

---

## What's working (so we don't break it)

Before the criticism: the platform has a strong foundation. The bones are right.

- **Discipline-aware pillar model** — the analytical spine is rare and valuable. Most coaching tools show one set of metrics for everyone; Metron tailors per discipline. Keep this.
- **One data source, multiple views** — the same client surfaces as a row, a card, a pulse dot, a profile hero, an inbox thread. Coherent.
- **Decision brief pattern** — "Sarah is ramping too quickly. ACWR 1.52..." → a single clear sentence with one primary action ("Approve & save"). This is the cleanest moment in the entire product. Everything else should aspire to feel like this.
- **Typography choice** — Geist sans and Geist mono are excellent. The product looks modern and considered.
- **Status color system** — green/amber/red/blue/grey palette is restrained and meaningful.

This audit is about getting *more* of the Decision Brief feeling everywhere, not about replacing what's working.

---

## The diagnosis: why it feels "crowded"

Crowding isn't a single problem. It's the compound interest of many small decisions that each, alone, are reasonable. Together they make the eye work too hard.

### Issue 1 — Too many ALL-CAPS micro-labels

Walk through `/coach`: `METRON · COACH · WEDNESDAY, MAY 27 · CHECKED IN · FLAGGED · REVIEWS DUE · PRIORITY QUEUE · 4 · STRENGTH · RUNNING · CYCLING · GENERAL · …`. Every section header, badge, sub-label, and stat tile lives in uppercase. ALL CAPS at small sizes (10–12 px) is **visually heavy**: each glyph occupies the same height, so the eye registers a constant rhythm of "shouts". Twenty shouts per screen = noise.

**Where you see it most**: pulse stats, section labels, discipline badges, pillar tile sub-labels, calendar TOPBAR row.

### Issue 2 — Cards-inside-cards (border inflation)

Most rows have at least two 1px borders: the outer card frame and the inner content frame. The decision brief is the worst offender: outer "card", inner "AI draft · review" header bar, the bullet line, and the bottom action button — all separated by borders. That's 4 horizontal lines competing for the eye in a single ~80px tall element.

**Why it matters**: every border is a visual gate. The eye has to cross it to keep reading. A dozen gates per screen = friction.

### Issue 3 — Status dot proliferation

On `/coach`, I count ~10 colored dots in the visible viewport. On Roster Pulse: 30+ dots (6 per row × 5 visible rows). They're informative, but at this density they become decorative — a green pointillist haze that the eye filters out.

**The trap**: when a status dot stops being noticed, it stops communicating. Save the dots for moments that actually need attention.

### Issue 4 — Three buttons of equal weight per card

Every priority card has **Open · Snooze · X** as three equally-styled outlined buttons stacked horizontally. The hierarchy says "all three are equally important", which they're not. Open is the action. Snooze is a rare alt-path. X is destructive. Without visual hierarchy, the eye stalls on the decision.

**Same pattern**: program cards have "Open · Assign · ⋯" — three equally weighted controls per row.

### Issue 5 — Color-coded chip overload

A typical priority card shows:
- Discipline chip (e.g. STRENGTH in green)
- Status chip (e.g. Load risk in red)
- A tone dot
- A sparkline in its own color

Four color sources arguing on a single 80×80 area. The eye doesn't know which one means "act now".

### Issue 6 — Repetitive metadata

The string "Hypertrophy block — Sarah/Tom · Wk 1 of 8 · Last check-in Sun" appears on the priority card, the clients list row, AND the profile header AND the inbox thread header. It's accurate but it's the same fact, restated 4 times in 4 places. Each restatement adds visual weight without adding information.

### Issue 7 — Sub-labels that don't compress

Each pillar tile has: icon · tone dot · TITLE · big value · sub-label. Five elements in a ~80×80 box. The sub-labels (e.g. "e1RM 8w", "Squat est.", "ACWR", "PEI −5%") are tiny mono-font tail text that don't earn their pixels — most testers won't decode "PEI −5%" without context.

### Issue 8 — Calendar density without breathing room

Every event is a fully-saturated colored block with white text. With 6 events visible per week, the calendar is a stained-glass window. Saturday and Sunday columns are 100% empty white space — a 40% real-estate loss balanced against 60% loud event blocks. The eye lacks rest.

### Issue 9 — No clear single focal point on `/coach`

The home page has 3 pulse stats, a search icon, a bell icon, a priority queue header with a filter button, and stacks of priority cards. When you land, the brain asks "where do I start?" and finds no answer — five things compete equally.

**Compare to**: Apple's Mail showing one unread message highlighted, or Linear showing today's prioritized triage as a single bold list. Metron has the same intent but spreads it across too many surfaces.

### Issue 10 — Sidebar is utilitarian, not welcoming

`Metron · Alex Chen · COACH · 7 nav items · Sign out`. Functional, but flat. There's no signal of belonging or warmth. A coach opens this 30 times a day — a small bit of personality (a warm initial avatar, a subtle greeting, a quiet "good morning" feel) costs nothing and improves the daily experience.

### Issue 11 — Reply boxes that ask too little

The Sarah profile has a "Reply to Sarah…" input directly beneath the check-in summary. It's well-placed, but it's also visually identical to every other input — a flat field with placeholder text. There's no warmth to the act of replying. For a coaching app, replying to a client is the most human moment in the workflow. It deserves a slight visual cue (perhaps a small "✱" or "✏️" inline, or a subtle accent border).

### Issue 12 — Empty states don't soften anything

"Not enough data yet" appears as bare text on white. It's accurate but unembraced — empty states are where the product talks directly to the user, and Metron's empty states are silent.

---

## The five high-impact, low-cost moves (do these first)

These are 1–2 day changes each that compound to a dramatically calmer experience.

### Move 1 — Demote micro-labels (drop the all-caps rhythm)

Replace small uppercase labels with **sentence-case at the same size + lower contrast**. The information remains; the shout disappears.

**Before:** `CHECKED IN · 6/12`
**After:** `Checked in · 6/12` in `var(--fg-tertiary)` (already a softer grey)

Apply this rule:
- Letter spacing 0.06em → 0 (drop the wide-letter affectation)
- Text transform uppercase → none
- Color `var(--fg-secondary)` → `var(--fg-tertiary)` for these labels

**Impact**: roughly 20 micro-labels per page lose 30% of their visual weight overnight. Hierarchy emerges automatically.

### Move 2 — Borderless cards inside containers

Audit any place where a `card` contains another bordered element. Drop the inner border, lean on whitespace instead.

**Targets**:
- The check-in card on the profile (currently outer-card + inner pain-note bar + inner reflection bar)
- The decision brief (outer card + inner ai-draft bar + inner action row)
- Calendar event blocks (drop the fill color, use a left-border accent + tone-tinted background)

**Rule of thumb**: if two bordered boxes touch, one of them is redundant.

### Move 3 — Single primary action per surface

Pick one verb per card. Demote the others to icon buttons or a "⋯" overflow menu.

**Priority card today**: `[Open] [Snooze] [X]` — three buttons of equal weight.
**Priority card tomorrow**: `[Open]` as a soft primary chip + `⋯` overflow that reveals Snooze/Dismiss.

**Program card today**: `[Open] [Assign] [⋯]` — same issue.
**Program card tomorrow**: program name + meta as a single link → primary action `Assign` as a smaller secondary chip → overflow ⋯ for Open/Archive/Duplicate.

**Why this is calming**: the eye learns "primary actions look like X" within 30 seconds, and then it stops scanning all the buttons on every card.

### Move 4 — Tone dots earn their pixels

Dots stay, but only when they communicate something the value alone doesn't. Concrete rules:
- **Pillar tiles**: keep the dot. The value alone ("1.52", "+6%") doesn't tell you whether it's healthy. The dot does.
- **Pulse rows**: drop the dot AND keep the label color. Coloring the value `var(--status-risk)` for an ACWR over 1.5 says everything the dot says, with one fewer element.
- **Roster pulse aggregate bar**: keep it. This is the platform's hero moment — three dots (35 green · 7 amber · 2 risk) actually communicate at a glance.

### Move 5 — Whitespace breathing

Every section currently uses 14–16px of vertical padding. Bump it to 20–24px between *unrelated* sections (e.g. between Six Pillars and This Week's Check-in). Keep tight (8–12px) *within* a related cluster (e.g. between the wellbeing sliders inside the check-in card).

**Rule**: spacing should mirror conceptual grouping. Big space = new topic. Small space = same topic.

**Impact**: zero new elements, just a redistribution of negative space. The page reads as "few things to look at" instead of "lots of things crammed together".

---

## Six richer moves (next quarter)

### Move 6 — Replace badges with text where context already disambiguates

On the priority card, the client's name has both a coloured `STRENGTH` chip AND the headline "ACWR 1.52 — up 28% week-over-week". The discipline is implied by the metric. Drop the chip in this specific surface. Keep it on the clients list (where discipline is the filter context) and on the profile hero.

### Move 7 — A clear "morning brief" hero on `/coach`

Instead of three pulse stats + priority queue + sparklines competing, lead with one focused panel:

> **Good morning, Alex.**
> **Two clients need decisions today.** Sarah (load risk, ACWR 1.52) and Marcus (adaptation slipping).
> → *Review Sarah* (primary button)

Below that, the priority queue can still exist as cards, but with the hero panel doing the "where do I start" work first.

This pattern (one bold sentence + one primary action) is how the Decision Brief on the profile feels — extend it to the home page.

### Move 8 — Calendar: subtle blocks, accented when current

Currently every event is fully colored. Switch to:
- **Today's events**: filled with the discipline color (current contrast)
- **Other days**: outlined / tone-tinted background, no white text

This makes "today" the focal point and the rest of the week recede appropriately.

Bonus: hide Saturday/Sunday columns by default (with a toggle) for coaches who don't work weekends.

### Move 9 — Empty states that talk

Replace "Not enough data yet" with one of:

> **We'll know more once Sarah logs two more sessions.** *(if it's a per-client empty state)*
> **Submit your first check-in and watch this fill in.** *(if it's the athlete view)*

Add a small soft illustration or icon (a tiny dotted ascending line, for example) to soften the void.

### Move 10 — The sidebar gets a tiny human moment

Current: `Metron · Alex Chen · COACH · …`
Better: a soft greeting that rotates by time of day above the nav.

> Good evening, Alex.
> 12 active athletes · 2 need you.

Tiny copy, but humans seeing "you" instead of "COACH" 30 times a day softens the whole platform.

### Move 11 — Pillar tiles: one fewer line

Each pillar tile has: icon + tone dot + uppercase title + big value + sub-label. Five elements. Drop the icon (or drop the sub-label — choose one). Four elements is calmer.

My preference: drop the icon. The tile label ("LOAD") and value ("1.52") + color tell the story. The icon is decorative.

### Move 12 — Animate state changes, not chrome

The product feels static. A 200ms tween when:
- A check-in is submitted (the dot transitions green→amber smoothly)
- A priority card is snoozed (it fades out rather than vanishing)
- A new message arrives in the inbox (a tiny dot pulses once)

Animation here is not decoration — it's a cognitive bridge. Done well, motion *reduces* cognitive load by signalling "the system noticed you".

---

## Concrete token tweaks (apply globally)

These are the smallest possible changes with the largest visual yield. All can be done in `app/globals.css` only.

| Token | Today | Recommend | Why |
|---|---|---|---|
| Section label letter-spacing | 0.06em | 0 | Drops the "shouty" feel |
| Section label text-transform | uppercase | none | Sentence-case is calmer |
| Section label color | --fg-secondary | --fg-tertiary | Quieter |
| Card border | 1px solid --border-subtle | 1px solid transparent + subtle box-shadow | Lighter framing |
| Card border-radius | 12px | 14–16px | Slightly softer corners across the board |
| Page vertical spacing between sections | 14px | 24px | More breathing room |
| Page horizontal padding (desktop) | 24px | 32px | Already wide; little change visually |
| Primary button color | --accent-primary (teal) | unchanged | The teal is good |
| Secondary button | bordered box | text-only with hover background | Less visual weight |
| Mono numbers | 13-14px | unchanged | Keep these for emphasis |

---

## What to deliberately NOT change

These are characteristics that define Metron's identity. Don't lose them in the pursuit of calmness.

- **The teal accent (`--accent-primary`)** — it's distinctive and quiet enough already
- **Geist sans + Geist mono pairing** — perfect for a quantitative coaching tool
- **Six pillars as a 6-tile grid** — the structure communicates the philosophy
- **Discipline-aware metrics** — Pace for runners, FTP for cyclists, etc.
- **Decision brief pattern** — this is the canonical "calm coaching moment"; replicate it elsewhere, don't dilute it
- **Status color semantics** — green/amber/red/blue are well-chosen; the issue is *quantity*, not palette
- **The sidebar layout** — works; just needs warmer copy
- **The minimalist landing page** — sets the right tone before sign-in

---

## Suggested implementation order

If you want to ship the calmness improvements over 2-3 sessions:

**Session 1 (2 hours)** — Token-only changes:
- Move 1 (drop ALL CAPS labels)
- Move 5 (more whitespace between sections)
- The token table above

**Session 2 (3 hours)** — Per-component cleanups:
- Move 2 (borderless inner cards)
- Move 3 (single primary action per card)
- Move 4 (audit tone dots)

**Session 3 (4 hours)** — Bigger moves:
- Move 7 (morning brief hero on /coach)
- Move 8 (calendar block softening)
- Move 10 (sidebar warmth)
- Move 9 (empty state copy)

After Session 1 alone, testers will feel the difference. Move 1 is the single highest-leverage change.

---

## The philosophical frame

A coaching app sits between data and intuition. Coaches are humans pattern-matching on numbers. The platform's job is to *enable* the pattern, not to *be* the pattern.

Right now, Metron shows the data. The next version should *quiet* the data so the pattern emerges. That's the difference between a dashboard and a tool.

**The test for any UI change**: does it help the coach reach a decision faster, with less effort, and feel calmer doing it? If yes, ship it. If no, the change is decoration.
