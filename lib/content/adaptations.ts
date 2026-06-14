// The "Invisible Adaptations" library — a static, curated, deterministic lookup
// mapping training intent → a client-facing "why this matters." It names the
// adaptation behind effort that produces no visible pump (a heavy single, an
// easy run, a tempo squat, a tendon-loading block) so the client understands
// what the quiet work is buying them.
//
// Client-safe (intentionally NOT "server-only"): rendered on /c/*. This mirrors
// the ethos of lib/analytics/disclosures.ts — every physiological claim is
// sourced or clearly hedged, and the tone is calm, honest, never hype or shame.
//
// HARD RULES (per docs/research/prescription-and-adaptations.md Part B + CLAUDE.md):
//   - Deterministic only. No LLM, no randomness, no generation. Pure lookup.
//   - resolveAdaptation is TOTAL: it always returns an AdaptationNote
//     (general-effort fallback), never null/empty.
//   - No medical/diagnostic claims ("supports resilience", not "prevents injury").
//   - Contested mechanisms are hedged in copy AND flagged via `confidence`.
//   - Timelines are honesty, not discouragement.
//
// Spec: docs/research/prescription-and-adaptations.md §B (≈34 entries).

// ---------------------------------------------------------------------------
// Public contract
// ---------------------------------------------------------------------------

/**
 * What the client UI renders for "why this matters."
 *
 * - `clientCue` is the calm, motivating, plain-English 1–2 sentence line the
 *   CLIENT reads. No hype, no shame.
 * - `caveat` is the honest one-liner (timescale / hedge where relevant). It is
 *   always a string; the fallback uses "" when there is genuinely nothing to add.
 * - `source` is "Author Year" (or "(general)" for the non-specific fallback).
 * - `confidence` flags how settled the science is, so the UI can mirror the
 *   disclosure tone (hedge the contested ones).
 */
export interface AdaptationNote {
  key: string;
  adaptation: string;
  clientCue: string;
  caveat: string;
  source: string;
  confidence: "well-established" | "mixed" | "contested";
}

/** Coarse movement-pattern buckets used for matching. */
export type AdaptationPattern =
  | "Squat"
  | "Hinge"
  | "Push"
  | "Pull"
  | "Carry"
  | "Core"
  | "Cardio";

/** Rep-range buckets. Derived from numeric reps when not supplied directly. */
export type AdaptationRepRange = "low" | "moderate" | "high" | "isometric";

export type AdaptationGoal =
  | "hypertrophy"
  | "strength"
  | "power"
  | "endurance"
  | "conditioning"
  | "mobility"
  | "gpp";

export type AdaptationDiscipline =
  | "strength"
  | "running"
  | "cycling"
  | "hyrox"
  | "functional"
  | "team"
  | "general";

/**
 * A library entry. `match` facets are all optional; the resolver scores an entry
 * by how many of its declared facets the input satisfies. An entry with no
 * `match` facets at all is treated as a pure fallback candidate (score 0) so it
 * can only win when nothing else matches.
 */
export interface AdaptationEntry {
  key: string;
  match: {
    pattern?: AdaptationPattern[];
    scheme?: string[]; // straight|pyramid|drop|rest_pause|cluster|top_backoff|wave|amrap|emom|for_time|interval|circuit
    goal?: AdaptationGoal[];
    repRange?: AdaptationRepRange[];
    discipline?: AdaptationDiscipline[];
    loadMode?: string[]; // absolute|percent_1rm|rpe|rir|bodyweight_pct|bodyweight
    // Substring tokens matched against the exercise name (lowercased), for the
    // few entries that are exercise-specific (e.g. sled / wall-ball → hyrox).
    exerciseTokens?: string[];
  };
  adaptation: string;
  clientCue: string;
  caveat: string;
  source: string;
  confidence: "well-established" | "mixed" | "contested";
}

/** Input to the resolver. Every field is optional and tolerant of null. */
export interface ResolveAdaptationInput {
  pattern?: string | null;
  scheme?: string | null;
  goal?: string | null;
  reps?: number | null; // working-set rep target (or the low end of a range)
  repsMax?: number | null; // high end when a range like 8–12 is prescribed
  disciplineId?: string | null;
  loadMode?: string | null;
  exerciseName?: string | null;
}

// ---------------------------------------------------------------------------
// The curated library (§B2). `confidence`: well-established | mixed | contested.
// Order is authoring-only; the resolver does not depend on it (ties break on
// specificity, then key, deterministically).
// ---------------------------------------------------------------------------

export const ADAPTATION_LIBRARY: readonly AdaptationEntry[] = [
  // --- Hypertrophy & muscle ------------------------------------------------
  {
    key: "hypertrophy-moderate-reps",
    match: {
      goal: ["hypertrophy"],
      repRange: ["moderate"],
      scheme: ["straight", "pyramid", "top_backoff"],
      pattern: ["Squat", "Hinge", "Push", "Pull"],
    },
    adaptation: "Myofibrillar hypertrophy",
    clientCue:
      "Sets of about 6-12 reps near effort are the bread-and-butter of building muscle size and the strength that comes with it.",
    caveat:
      "Visible change takes weeks; the muscle is adapting before the mirror shows it.",
    source: "Schoenfeld 2010",
    confidence: "well-established",
  },
  {
    key: "hypertrophy-high-reps-pump",
    match: {
      goal: ["hypertrophy"],
      repRange: ["high"],
      scheme: ["straight"],
    },
    adaptation: "Metabolic stress / sarcoplasmic",
    clientCue:
      "Higher-rep 'burn' sets add training volume and that deep pump — useful size work even when the weight is light.",
    caveat:
      "The classic myofibrillar-vs-sarcoplasmic split is still debated; treat the 'pump' as one tool, not magic.",
    source: "Schoenfeld 2013",
    confidence: "mixed",
  },
  {
    key: "hypertrophy-volume-driver",
    match: {
      goal: ["hypertrophy"],
    },
    adaptation: "Dose-response of weekly volume",
    clientCue:
      "More quality sets per week (to a point) tends to mean more muscle — consistency across weeks is doing the heavy lifting here.",
    caveat: "Returns flatten and then reverse if recovery can't keep up.",
    source: "Schoenfeld 2017",
    confidence: "well-established",
  },
  {
    key: "lengthened-partials",
    match: {
      goal: ["hypertrophy"],
      pattern: ["Squat", "Hinge", "Pull"],
    },
    adaptation: "Hypertrophy at long muscle length",
    clientCue:
      "Training a muscle in its stretched position can be a potent size stimulus — that's why the bottom of the range matters.",
    caveat: "Newer finding; promising but still being replicated.",
    source: "Schoenfeld 2020; Maeo 2021",
    confidence: "mixed",
  },
  {
    key: "drop-set-efficiency",
    match: {
      scheme: ["drop"],
    },
    adaptation: "Effective reps under fatigue",
    clientCue:
      "Drop sets squeeze extra muscle-building reps into less time by pushing close to failure with lighter loads.",
    caveat:
      "Time-efficient, not magically superior to straight sets matched for effort.",
    source: "Schoenfeld 2017",
    confidence: "mixed",
  },
  {
    key: "mind-muscle-finisher",
    match: {
      scheme: ["drop", "rest_pause"],
      repRange: ["high"],
      goal: ["hypertrophy", "gpp"],
    },
    adaptation: "Metabolic stress, work capacity",
    clientCue:
      "A high-rep finisher tops off the muscle's work for the day — light load, real stimulus.",
    caveat: "A complement to your heavy work, not a replacement for it.",
    source: "Schoenfeld 2013",
    confidence: "mixed",
  },

  // --- Maximal strength, neural drive, power, speed ------------------------
  {
    key: "max-strength-heavy-single",
    match: {
      goal: ["strength"],
      repRange: ["low"],
      // Heavy-single INTENT is defined by low reps + heavy load + a compound
      // pattern, not by a scheme literal. We list the schemes that co-occur with
      // top-end work (incl. the app's real per_set / superset tokens) so the
      // scheme facet can BOOST without disqualifying — a heavy 5-rep back squat
      // logged as `per_set` must still resolve to Strength, not be excluded.
      scheme: ["straight", "top_backoff", "wave", "cluster", "per_set", "superset"],
      loadMode: ["percent_1rm", "absolute"],
      pattern: ["Squat", "Hinge", "Push", "Pull"],
    },
    adaptation: "Neural drive / intramuscular coordination",
    clientCue:
      "Heavy singles and doubles teach your nervous system to fire more of the muscle at once — you get stronger even when the muscle doesn't get bigger.",
    caveat:
      "Much of early strength gain is neural; the number can climb without visible change.",
    source: "Folland & Williams 2007",
    confidence: "well-established",
  },
  {
    key: "strength-low-reps",
    match: {
      goal: ["strength"],
      repRange: ["low"],
    },
    adaptation: "Maximal strength, ≤5 reps",
    clientCue:
      "Low-rep, heavy work builds top-end strength — the foundation everything else is built on.",
    caveat: "Demands good technique and full recovery between sessions.",
    source: "ACSM 2009",
    confidence: "well-established",
  },
  {
    key: "rfd-explosive-tempo",
    match: {
      goal: ["power"],
      pattern: ["Squat", "Hinge", "Push", "Pull"],
    },
    adaptation: "Rate of force development",
    clientCue:
      "Moving the bar as fast as you can (with control) trains how quickly you produce force — the basis of power and speed.",
    caveat:
      "RFD is trainable but specific: fast intent matters more than the load here.",
    source: "Aagaard 2002",
    confidence: "well-established",
  },
  {
    key: "power-cluster",
    match: {
      scheme: ["cluster"],
      goal: ["power", "strength"],
    },
    adaptation: "Power with quality reps",
    clientCue:
      "Short rests inside the set keep every rep fast and powerful instead of grinding — quality over grind.",
    caveat: "Best for power/strength, not for chasing a pump.",
    source: "Haff 2008",
    confidence: "mixed",
  },
  {
    key: "sprint-speed",
    match: {
      goal: ["power"],
      discipline: ["running", "team", "hyrox"],
      exerciseTokens: ["sprint", "jump", "bound", "plyo", "stride"],
    },
    adaptation: "Neuromuscular speed, stride power",
    clientCue:
      "Sprint and jump work trains the fast, powerful end of your engine — the gear steady cardio never reaches.",
    caveat:
      "High-intensity and high-skill; needs full recovery to be done well.",
    source: "Haugen 2019",
    confidence: "well-established",
  },
  {
    key: "pap-wave",
    match: {
      scheme: ["wave"],
      goal: ["strength", "power"],
    },
    adaptation: "Post-activation potentiation",
    clientCue:
      "A heavy primer can briefly 'wake up' the nervous system so the next set moves faster.",
    caveat: "The effect is short-lived and individual — a tool, not a guarantee.",
    source: "Tillin & Bishop 2009",
    confidence: "mixed",
  },
  {
    key: "pause-rep-positional",
    match: {
      goal: ["strength"],
      scheme: ["straight", "top_backoff"],
      pattern: ["Squat", "Hinge", "Push"],
    },
    adaptation: "Positional strength",
    clientCue:
      "Pausing in the hardest position removes the bounce and builds strength exactly where you're weakest.",
    caveat:
      "It'll feel harder at the same weight — that's the point, not a setback.",
    source: "Folland & Williams 2007",
    confidence: "mixed",
  },

  // --- Tendon, connective tissue, eccentric tolerance ---------------------
  {
    key: "tendon-stiffness",
    match: {
      pattern: ["Squat", "Hinge", "Push", "Pull"],
      loadMode: ["percent_1rm", "absolute"],
      goal: ["strength"],
    },
    adaptation: "Tendon stiffness & CSA",
    clientCue:
      "Slow, heavy and held loads gradually stiffen and thicken your tendons — the quiet adaptation that lets them transfer force and handle harder training later.",
    caveat:
      "Tendons adapt slowly — over months, not weeks. This is a long game, and that's normal.",
    source: "Bohm 2015",
    confidence: "well-established",
  },
  {
    key: "tendon-isometric",
    match: {
      repRange: ["isometric"],
    },
    adaptation: "Tendon loading via isometrics",
    clientCue:
      "Long isometric holds load the tendon steadily — a joint-friendly way to build resilience in the connective tissue.",
    caveat: "Months-long timeline; supports resilience, not a cure for pain.",
    source: "Bohm 2015; Rio 2015",
    confidence: "mixed",
  },
  {
    key: "eccentric-tolerance",
    match: {
      goal: ["strength", "hypertrophy"],
      pattern: ["Squat", "Hinge", "Pull", "Push"],
    },
    adaptation: "Eccentric tissue tolerance",
    clientCue:
      "Controlled lowering (the eccentric) builds the muscle's and tendon's tolerance to load — a big part of staying robust.",
    caveat:
      "Expect more next-day soreness early on; it settles as you adapt (the 'repeated-bout effect').",
    source: "Hyldahl 2017",
    confidence: "well-established",
  },
  {
    key: "tempo-eccentric-tut",
    match: {
      // Resolved primarily via the tempo signal the resolver derives; also a
      // sensible default for moderate-rep controlled work.
      repRange: ["moderate"],
      goal: ["hypertrophy", "strength"],
    },
    adaptation: "Time-under-tension, eccentric",
    clientCue:
      "A slow lowering tempo keeps the muscle working longer per rep and loads the tendon — more stimulus from the same weight.",
    caveat:
      "Slower tempo means lighter loads feel hard; judge by effort, not the number.",
    source: "Schoenfeld 2015",
    confidence: "mixed",
  },
  {
    key: "connective-prep",
    match: {
      goal: ["mobility", "gpp"],
      repRange: ["moderate", "high"],
    },
    adaptation: "Connective-tissue readiness",
    clientCue:
      "Lighter prep work and full ranges get joints and connective tissue ready before heavier loads — laying track ahead of the train.",
    caveat:
      "A gradual on-ramp; the benefit is in the consistency, not any single session.",
    source: "Bohm 2015",
    confidence: "mixed",
  },

  // --- Motor learning, skill, "muscle memory" -----------------------------
  {
    key: "motor-learning-technique",
    match: {
      loadMode: ["rpe", "rir", "bodyweight"],
      goal: ["strength", "power"],
    },
    adaptation: "Motor learning / skill",
    clientCue:
      "Repeating a lift with good form wires the movement pattern — it gets smoother and stronger because your brain and muscles are learning it.",
    caveat: "Skill is built by reps over time; light technique work is never wasted.",
    source: "Schmidt & Lee 2011",
    confidence: "well-established",
  },
  {
    key: "muscle-memory-myonuclei",
    match: {
      // Intentionally facet-light: this is a "returning after a break" note the
      // UI can surface contextually. Kept low-specificity so it rarely outranks
      // a precise scheme/goal match.
      goal: ["hypertrophy", "strength"],
    },
    adaptation: "Myonuclear retention ('muscle memory')",
    clientCue:
      "Muscle you've built before tends to come back faster after a break — your body seems to keep some of the cellular 'scaffolding'.",
    caveat:
      "The exact mechanism (myonuclei) is still debated in humans; the practical upside — faster return — is well observed.",
    source: "Gundersen 2016; Snijders 2020",
    confidence: "mixed",
  },
  {
    key: "skill-conditioning-pacing",
    match: {
      scheme: ["amrap", "emom", "for_time", "interval"],
      goal: ["conditioning"],
    },
    adaptation: "Pacing skill under fatigue",
    clientCue:
      "Repeating a conditioning piece teaches your pacing — you learn to hold the right effort instead of blowing up early.",
    caveat: "Pacing is a learned skill; early sessions are practice, not a verdict.",
    source: "Foster 2017",
    confidence: "mixed",
  },

  // --- Work capacity, capillarisation, mitochondria, aerobic base ----------
  {
    key: "aerobic-base-easy-run",
    match: {
      discipline: ["running"],
      goal: ["endurance"],
      pattern: ["Cardio"],
    },
    adaptation: "Mitochondrial density, aerobic base",
    clientCue:
      "Easy runs build the engine — more mitochondria and capillaries — so harder efforts feel easier and you recover faster. It's the most important work that feels the least dramatic.",
    caveat:
      "The gains are invisible and gradual; trust the easy days, they're not 'junk miles'.",
    source: "Holloszy 1967; Seiler 2010",
    confidence: "well-established",
  },
  {
    key: "capillarisation-zone2",
    match: {
      discipline: ["cycling", "running"],
      goal: ["endurance"],
      pattern: ["Cardio"],
    },
    adaptation: "Capillary density, fat oxidation",
    clientCue:
      "Steady, conversational-pace work grows the tiny blood vessels feeding your muscles — better fuel delivery and endurance.",
    caveat: "Builds over weeks to months of consistent volume.",
    source: "Holloszy 1967",
    confidence: "well-established",
  },
  {
    key: "work-capacity-circuit",
    match: {
      scheme: ["circuit"],
      goal: ["gpp", "conditioning"],
    },
    adaptation: "General work capacity (GPP)",
    clientCue:
      "Circuits and giant sets raise your overall work capacity — how much quality work you can do and recover from.",
    caveat: "A base that makes the rest of your training possible; not the same as max strength.",
    source: "Plisk 2003",
    confidence: "mixed",
  },
  {
    key: "conditioning-amrap",
    match: {
      scheme: ["amrap", "for_time"],
      goal: ["conditioning", "endurance"],
      discipline: ["functional", "hyrox", "general", "team"],
    },
    adaptation: "Cardiovascular + muscular endurance",
    clientCue:
      "AMRAP pieces push your heart, lungs and muscles to keep producing under fatigue — your conditioning ceiling rises.",
    caveat: "Score will swing with sleep and stress; one off day isn't a trend.",
    source: "Buchheit & Laursen 2013",
    confidence: "well-established",
  },
  {
    key: "hiit-vo2",
    match: {
      scheme: ["interval", "emom"],
      goal: ["conditioning", "endurance"],
      pattern: ["Cardio"],
    },
    adaptation: "VO₂max / aerobic power",
    clientCue:
      "Hard intervals stretch the top of your aerobic engine — the size of the gear you can hold when it really matters.",
    caveat: "High cost to recovery; effective in small, well-spaced doses.",
    source: "Buchheit & Laursen 2013",
    confidence: "well-established",
  },

  // --- Lactate / threshold, endurance specifics ----------------------------
  {
    key: "lactate-threshold-tempo",
    match: {
      scheme: ["interval"],
      discipline: ["running"],
      goal: ["endurance"],
    },
    adaptation: "Lactate threshold",
    clientCue:
      "Tempo/threshold work raises the pace you can hold before fatigue piles up — you go faster at the same effort.",
    caveat: "Improvements show over weeks; one session won't move the needle.",
    source: "Seiler 2010",
    confidence: "well-established",
  },
  {
    key: "ftp-sweetspot",
    match: {
      discipline: ["cycling"],
      goal: ["endurance", "conditioning"],
      scheme: ["interval"],
    },
    adaptation: "Functional threshold power",
    clientCue:
      "Sustained efforts near your threshold lift the power you can hold for the long haul — the heart of cycling fitness.",
    caveat: "FTP is a moving target; expect step changes, not daily gains.",
    source: "Allen & Coggan 2010",
    confidence: "mixed",
  },
  {
    key: "vdot-quality",
    match: {
      discipline: ["running"],
      goal: ["endurance", "conditioning"],
      pattern: ["Cardio"],
    },
    adaptation: "Running economy / VDOT",
    clientCue:
      "Quality running at the right paces nudges your whole fitness profile up — you cover more ground for the same effort.",
    caveat: "VDOT is a model/estimate, not a verdict on a single run.",
    source: "Daniels 2013",
    confidence: "mixed",
  },
  {
    key: "easy-recovery-adaptation",
    match: {
      discipline: ["running", "cycling", "general"],
      goal: ["endurance"],
    },
    adaptation: "Recovery / supercompensation",
    clientCue:
      "Easy and rest days are when the adaptation actually happens — the hard work only counts if you absorb it.",
    caveat: "More isn't always better; recovery is part of the training, not time off from it.",
    source: "Seiler 2010",
    confidence: "well-established",
  },

  // --- Mobility / ROM & bone -----------------------------------------------
  {
    key: "mobility-full-rom",
    match: {
      goal: ["mobility"],
    },
    adaptation: "Range of motion, strength at length",
    clientCue:
      "Training through a full range builds strength and usable mobility at the same time — you own the positions you train.",
    caveat: "Loaded full-range work tends to beat passive stretching for lasting change.",
    source: "Morton 2011",
    confidence: "mixed",
  },
  {
    key: "bone-mineral-density",
    match: {
      // Bone density is a real but BACKGROUND adaptation of almost any loaded
      // lift — surfacing it as the PRIMARY benefit of an ordinary compound reads
      // as the app missing the point (a heavy squat is Strength first). So it is
      // demoted to an explicit-signal fallback: it only scores when the exercise
      // name carries a clear bone/osteo/impact intent. With no such token it
      // scores 0 (fallback-tier) and can never outrank a real strength /
      // hypertrophy / tendon match — but it stays reachable for the rare case it
      // is genuinely the point (e.g. an osteoporosis-focused impact drill).
      exerciseTokens: [
        "bone",
        "osteo",
        "impact",
        "plyo",
        "jump",
        "hop",
        "bound",
        "skip",
        "depth jump",
      ],
    },
    adaptation: "Bone mineral density",
    clientCue:
      "Lifting heavy and impact work signal your bones to stay dense and strong — one of the best long-term investments you can make.",
    caveat: "Bone responds slowly, over months to years; the payoff is in the decades.",
    source: "Wolff's law; Beck 2017",
    confidence: "well-established",
  },
  {
    key: "hyrox-station-strength-endurance",
    match: {
      discipline: ["hyrox"],
      goal: ["conditioning", "gpp", "endurance"],
      exerciseTokens: ["sled", "wall ball", "wall-ball", "wallball", "burpee", "lunge", "row", "ski", "carry", "farmer"],
    },
    adaptation: "Strength-endurance (sport-specific)",
    clientCue:
      "Station work like sled and wall-balls builds strength you can repeat under fatigue — exactly what race day demands.",
    caveat: "Specific to the demand; pace it so form holds when you're tired.",
    source: "Schoenfeld 2017",
    confidence: "mixed",
  },
  {
    key: "carry-loaded",
    match: {
      pattern: ["Carry"],
      exerciseTokens: ["carry", "farmer", "yoke", "suitcase"],
    },
    adaptation: "Trunk stability, grip, structural load tolerance",
    clientCue:
      "Loaded carries build a braced trunk, a strong grip and the whole-body stiffness that makes everything else feel sturdier.",
    caveat: "Build the distance and load gradually; let your grip and posture set the pace.",
    source: "Plisk 2003",
    confidence: "mixed",
  },
  {
    key: "core-bracing",
    match: {
      pattern: ["Core"],
      repRange: ["moderate", "high"],
      // Core movements (incl. isometric holds like planks/pallof) win via the
      // Core pattern + token; a generic, body-part-less hold falls to the
      // dedicated tendon-isometric cue instead.
      exerciseTokens: [
        "plank",
        "pallof",
        "hollow",
        "dead bug",
        "crunch",
        "sit-up",
        "situp",
        "rollout",
        "ab wheel",
        "anti-rotation",
      ],
    },
    adaptation: "Trunk bracing & anti-movement stability",
    clientCue:
      "Core work teaches your trunk to stay stiff and stable, so force travels cleanly between your upper and lower body instead of leaking.",
    caveat: "Quality of the brace matters more than the rep count here.",
    source: "McGill 2010",
    confidence: "mixed",
  },
  {
    key: "general-longevity-consistency",
    match: {
      discipline: ["general"],
    },
    adaptation: "Adherence / dose-response",
    clientCue:
      "Showing up regularly — even moderate sessions — is the single biggest driver of long-term health and capability.",
    caveat: "The best program is the one you keep doing; consistency beats intensity over years.",
    source: "Warburton 2006",
    confidence: "well-established",
  },

  // --- Mandatory fallback (no `match` facets → only wins when nothing else) -
  {
    key: "general-effort",
    match: {},
    adaptation: "Non-specific training effect",
    clientCue:
      "Every honest session adds up — strength, conditioning and resilience are built from consistent, repeated effort.",
    caveat: "",
    source: "(general)",
    confidence: "well-established",
  },
];

/** The fallback the resolver returns when no facets match. Guaranteed present. */
const FALLBACK: AdaptationEntry =
  ADAPTATION_LIBRARY.find((e) => e.key === "general-effort") ??
  // Defensive: the library above always contains it, but never return null.
  {
    key: "general-effort",
    match: {},
    adaptation: "Non-specific training effect",
    clientCue:
      "Every honest session adds up — strength, conditioning and resilience are built from consistent, repeated effort.",
    caveat: "",
    source: "(general)",
    confidence: "well-established",
  };

// ---------------------------------------------------------------------------
// Input normalisation
// ---------------------------------------------------------------------------

const VALID_PATTERNS: ReadonlySet<string> = new Set<AdaptationPattern>([
  "Squat",
  "Hinge",
  "Push",
  "Pull",
  "Carry",
  "Core",
  "Cardio",
]);

const VALID_DISCIPLINES: ReadonlySet<string> = new Set<AdaptationDiscipline>([
  "strength",
  "running",
  "cycling",
  "hyrox",
  "functional",
  "team",
  "general",
]);

/**
 * Infer a movement pattern from a free-text exercise name. Conservative: returns
 * null when nothing matches, so a bad guess never beats an explicit `pattern`.
 * Order matters — earlier checks win (e.g. "front squat" → Squat before "Push").
 */
function inferPatternFromName(name: string): AdaptationPattern | null {
  const n = name.toLowerCase();
  if (/(squat|lunge|leg press|step[- ]?up|pistol)/.test(n)) return "Squat";
  if (/(deadlift|hinge|rdl|romanian|good[- ]?morning|hip thrust|swing|clean|snatch|kettlebell)/.test(n))
    return "Hinge";
  if (/(carry|farmer|yoke|suitcase)/.test(n)) return "Carry";
  if (/(plank|crunch|sit[- ]?up|hollow|dead bug|pallof|ab |abs|rollout|core)/.test(n))
    return "Core";
  if (/(run|jog|sprint|cycl|bike|ride|row\b|erg|ski|swim|cardio|treadmill|elliptical)/.test(n))
    return "Cardio";
  if (/(bench|press|push|dip|jerk)/.test(n)) return "Push";
  if (/(pull|row|chin|lat|curl|face pull)/.test(n)) return "Pull";
  return null;
}

/**
 * Derive a rep-range bucket from numeric reps. When a range is given (reps +
 * repsMax) the LOWER end drives the bucket — a 3-5 prescription is "low" because
 * the intent is heavy. Isometrics are signalled by reps == 0 or a "hold/iso"
 * exercise name (handled by the caller passing repRange explicitly is also fine).
 */
function deriveRepRange(
  reps: number | null | undefined,
  repsMax: number | null | undefined,
): AdaptationRepRange | null {
  const low = typeof reps === "number" && Number.isFinite(reps) ? reps : null;
  const high = typeof repsMax === "number" && Number.isFinite(repsMax) ? repsMax : null;
  const anchor = low ?? high;
  if (anchor === null) return null;
  if (anchor <= 0) return "isometric";
  if (anchor <= 5) return "low";
  if (anchor <= 12) return "moderate";
  return "high";
}

/** Normalised, lowercased view of the input the scorer reads. */
interface NormalizedInput {
  pattern: AdaptationPattern | null;
  /** True when `pattern` was inferred (from name/discipline), not supplied. */
  patternInferred: boolean;
  scheme: string | null;
  goal: string | null;
  repRange: AdaptationRepRange | null;
  discipline: AdaptationDiscipline | null;
  loadMode: string | null;
  exerciseNameLower: string | null;
}

// The app's LoadMode vocabulary ("kg" | "pct1rm" | "rpe" | "rir") differs from
// the library's facet vocabulary ("absolute" | "percent_1rm" | "rpe" | "rir" | …).
// Alias the two that diverge so %1RM / absolute entries match instead of being
// disqualified; rpe/rir already line up.
function normalizeLoadMode(m: string | null | undefined): string | null {
  if (!m) return null;
  const lower = m.toLowerCase();
  if (lower === "pct1rm" || lower === "percent_1rm") return "percent_1rm";
  if (lower === "kg" || lower === "absolute") return "absolute";
  return lower; // rpe, rir, bodyweight, …
}

function normalize(input: ResolveAdaptationInput): NormalizedInput {
  // Pattern: explicit value wins; otherwise infer from the exercise name. We
  // track whether the pattern was inferred so the scorer can weight an explicit
  // pattern above a guessed one (an inferred Cardio must not outrank a scheme).
  let pattern: AdaptationPattern | null = null;
  let patternInferred = false;
  if (input.pattern) {
    // Accept case-insensitively but normalise to the canonical capitalised form.
    const match = [...VALID_PATTERNS].find(
      (p) => p.toLowerCase() === input.pattern!.toLowerCase(),
    );
    pattern = (match as AdaptationPattern) ?? null;
  }
  if (!pattern && input.exerciseName) {
    pattern = inferPatternFromName(input.exerciseName);
    if (pattern) patternInferred = true;
  }

  const discipline =
    input.disciplineId && VALID_DISCIPLINES.has(input.disciplineId.toLowerCase())
      ? (input.disciplineId.toLowerCase() as AdaptationDiscipline)
      : null;

  // Endurance disciplines with no explicit pattern read as Cardio by default.
  if (!pattern && (discipline === "running" || discipline === "cycling")) {
    pattern = "Cardio";
    patternInferred = true;
  }

  return {
    pattern,
    patternInferred,
    scheme: input.scheme ? input.scheme.toLowerCase() : null,
    goal: input.goal ? input.goal.toLowerCase() : null,
    repRange: deriveRepRange(input.reps, input.repsMax),
    discipline,
    loadMode: normalizeLoadMode(input.loadMode),
    exerciseNameLower: input.exerciseName ? input.exerciseName.toLowerCase() : null,
  };
}

// ---------------------------------------------------------------------------
// Scoring
// ---------------------------------------------------------------------------
//
// MATCHING LOGIC (deterministic, total):
//
//   1. Normalise the input: lowercase scalars, infer `pattern` from the
//      exercise name when not given, derive a `repRange` bucket from numeric
//      reps, and default endurance disciplines to a Cardio pattern. Whether the
//      pattern was inferred (vs. supplied) is tracked for weighting.
//
//   2. For each library entry, compute a WEIGHTED score: each declared `match`
//      facet the input satisfies adds its weight. A facet matches when the
//      input's value is in the entry's allowed list (case-insensitive);
//      `exerciseTokens` match when any token is a substring of the lowercased
//      exercise name. Weights reflect how intent-defining a facet is:
//        scheme=3, exerciseTokens=3, isometric repRange=3  (defining signals)
//        explicit pattern=2, discipline=2, loadMode=2, goal=2, other repRange=2
//        inferred pattern=1                                  (a soft guess)
//      A facet the entry declares but the input doesn't specify is neutral
//      (skipped) — so partial inputs degrade gracefully. The fallback (no
//      declared facets) always scores 0.
//
//   3. CONFLICT RULE: if the input specifies a facet and the entry declares that
//      same facet but the value is NOT in its list, the entry is DISQUALIFIED.
//      This stops a "strength / low-rep" entry winning on a shared `pattern`
//      facet when the input goal is explicitly "endurance". An *inferred*
//      pattern never disqualifies (it's a guess) — it only fails to add weight.
//      Disqualified entries can never beat the fallback.
//
//   4. Pick the highest weighted score. Ties break deterministically by:
//        a. matched-facet count — the entry that satisfied MORE distinct facets
//           wins (genuine specificity, not merely declared facets);
//        b. then lexical `key` order — so the result is fully reproducible.
//
//   5. If the best real score is <= 0, return the mandatory `general-effort`
//      fallback. The function is therefore TOTAL: never null, never empty,
//      never an LLM call.

// Facet weights — defining signals outrank generic/contextual ones.
const W_DEFINING = 3; // scheme, exerciseTokens, isometric hold
const W_NORMAL = 2; // explicit pattern, goal, discipline, loadMode, rep bucket
const W_INFERRED_PATTERN = 1; // pattern guessed from a name/discipline default

interface ScoredEntry {
  entry: AdaptationEntry;
  score: number;
  matchedFacets: number; // count of distinct facets actually satisfied
  disqualified: boolean;
}

function scoreEntry(entry: AdaptationEntry, input: NormalizedInput): ScoredEntry {
  const m = entry.match;
  let score = 0;
  let matchedFacets = 0;
  let disqualified = false;

  // A weighted list facet. Input has a value:
  //   - in the entry's list  → += weight, matchedFacets++
  //   - declared but not in list → conflict (DQ), unless `soft` (just no add)
  // Input has no value → neutral (skip).
  const scoreList = (
    inputValue: string | null,
    allowed: readonly string[] | undefined,
    weight: number,
    soft = false,
  ): void => {
    if (!allowed || allowed.length === 0) return; // entry doesn't constrain this
    if (inputValue === null) return; // input doesn't specify it → neutral
    const allowedLower = allowed.map((a) => a.toLowerCase());
    if (allowedLower.includes(inputValue.toLowerCase())) {
      score += weight;
      matchedFacets += 1;
    } else if (!soft) {
      disqualified = true;
    }
  };

  // Pattern: explicit patterns weigh more and may disqualify; an inferred
  // pattern is a soft guess (weak weight, never disqualifying).
  scoreList(
    input.pattern,
    m.pattern,
    input.patternInferred ? W_INFERRED_PATTERN : W_NORMAL,
    input.patternInferred,
  );
  scoreList(input.scheme, m.scheme, W_DEFINING);
  scoreList(input.goal, m.goal, W_NORMAL);
  // An isometric prescription is itself a defining signal; other rep buckets
  // are ordinary context. An isometric input never DISQUALIFIES an entry —
  // holding a position is an execution style, not a contradicting intent, so a
  // hold of a strength/hypertrophy movement can still match that entry.
  scoreList(
    input.repRange,
    m.repRange,
    input.repRange === "isometric" ? W_DEFINING : W_NORMAL,
    input.repRange === "isometric",
  );
  scoreList(input.discipline, m.discipline, W_NORMAL);
  scoreList(input.loadMode, m.loadMode, W_NORMAL);

  // exerciseTokens: substring match against the exercise name. A strong,
  // intent-defining signal, but additive only — never disqualifying, since a
  // free-text name's absence of a token is uninformative.
  if (m.exerciseTokens && m.exerciseTokens.length && input.exerciseNameLower) {
    const hit = m.exerciseTokens.some((t) =>
      input.exerciseNameLower!.includes(t.toLowerCase()),
    );
    if (hit) {
      score += W_DEFINING;
      matchedFacets += 1;
    }
  }

  return {
    entry,
    score: disqualified ? -1 : score,
    matchedFacets,
    disqualified,
  };
}

// ---------------------------------------------------------------------------
// Public resolver
// ---------------------------------------------------------------------------

/**
 * Resolve the single best "why this matters" note for a prescribed piece of
 * work. Pure and total: deterministic scoring over ADAPTATION_LIBRARY with a
 * mandatory general-effort fallback. Never returns null/empty, never calls an
 * LLM. See the MATCHING LOGIC comment above for the scoring rules.
 */
export function resolveAdaptation(input: ResolveAdaptationInput): AdaptationNote {
  const norm = normalize(input);

  let best: ScoredEntry | null = null;
  for (const entry of ADAPTATION_LIBRARY) {
    if (entry.key === FALLBACK.key) continue; // fallback handled explicitly below
    const scored = scoreEntry(entry, norm);
    if (scored.score <= 0) continue; // no positive match (or disqualified)

    if (best === null) {
      best = scored;
      continue;
    }
    // Tiebreak: higher weighted score, then more matched facets (genuine
    // specificity), then lexical key order (fully reproducible).
    if (
      scored.score > best.score ||
      (scored.score === best.score && scored.matchedFacets > best.matchedFacets) ||
      (scored.score === best.score &&
        scored.matchedFacets === best.matchedFacets &&
        scored.entry.key < best.entry.key)
    ) {
      best = scored;
    }
  }

  const chosen = best ? best.entry : FALLBACK;
  return toNote(chosen);
}

/** Strip the internal `match` block; return only what the client UI renders. */
function toNote(entry: AdaptationEntry): AdaptationNote {
  return {
    key: entry.key,
    adaptation: entry.adaptation,
    clientCue: entry.clientCue,
    caveat: entry.caveat,
    source: entry.source,
    confidence: entry.confidence,
  };
}

/** Direct lookup by key (e.g. for tests or pinned cues). Falls back, never null. */
export function adaptationByKey(key: string): AdaptationNote {
  const found = ADAPTATION_LIBRARY.find((e) => e.key === key);
  return toNote(found ?? FALLBACK);
}
