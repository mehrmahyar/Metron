// Idempotent seed. Wipes & rebuilds disciplines + an optional demo coach when
// SEED_DEMO=1 (default in dev). Production-like flows expect users to sign up.
import { PrismaClient } from "@prisma/client";
import { randomBytes, scrypt as scryptCb } from "crypto";
import { promisify } from "util";
import {
  clients,
  priorities,
  programs,
  templates,
  exercises,
  calendar,
  services,
  threads,
  messages,
  coach as coachInfo
} from "../lib/demo-data";

const prisma = new PrismaClient();
const scrypt = promisify(scryptCb) as (
  password: string | Buffer,
  salt: string | Buffer,
  keylen: number
) => Promise<Buffer>;

async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const hash = await scrypt(password, salt, 64);
  return `scrypt$${salt.toString("hex")}$${hash.toString("hex")}`;
}

const csv = (arr: number[]) => arr.join(",");

const disciplines = [
  {
    id: "strength",
    name: "Strength training",
    short: "Strength",
    description: "1RMs, hypertrophy blocks, powerlifting prep.",
    color: "#1B4B49",
    pillarsSpec: [
      "perf|Performance|Is the work getting easier or harder?",
      "onerm|1RMs|Are the lifts moving up?",
      "load|Load|Is volume safe to ramp?",
      "adapt|Adaptation|How is the body adapting?",
      "precision|Precision|Are we executing the plan?",
      "body|Body|Is body composition trending?"
    ].join(";"),
    pillarsShort: "Perf;1RM;Load;Adapt;Prec;Body",
    metricKeys: "e1rm,acwr,srpe,monotony,strain,bodyweight",
    position: 0
  },
  {
    id: "running",
    name: "Running & endurance",
    short: "Running",
    description: "Road, trail, track. Mileage + pace + recovery.",
    color: "#7A3E15",
    pillarsSpec: [
      "perf|Performance|Are race paces coming down?",
      "pace|Pace|Easy/hard split healthy?",
      "load|Load (ACWR)|Is weekly mileage ramping safely?",
      "recovery|Recovery|Resting well between sessions?",
      "adherence|Adherence|Hitting the planned runs?",
      "body|Body|Composition supporting performance?"
    ].join(";"),
    pillarsShort: "Perf;Pace;Load;Recov;Adher;Body",
    metricKeys: "weekly_mileage,acwr,easy_hard_split,vdot,longest_run,bodyweight",
    position: 1
  },
  {
    id: "cycling",
    name: "Cycling",
    short: "Cycling",
    description: "Road, gravel, indoor. FTP-based training load.",
    color: "#1F3D8B",
    pillarsSpec: [
      "perf|Performance|FTP trending up?",
      "ftp|FTP|Threshold power improving?",
      "load|Load (TSS)|Training stress in the safe band?",
      "recovery|Recovery|Sleep + HRV healthy?",
      "adherence|Adherence|Hitting prescribed rides?",
      "body|Body|Power-to-weight trending?"
    ].join(";"),
    pillarsShort: "Perf;FTP;Load;Recov;Adher;Body",
    metricKeys: "ftp,weekly_tss,intensity_factor,np,longest_ride,bodyweight",
    position: 2
  },
  {
    id: "hyrox",
    name: "HYROX & hybrid",
    short: "HYROX",
    description: "Hybrid race prep — running + functional stations.",
    color: "#5A1A6B",
    pillarsSpec: [
      "perf|Performance|Total event time trending down?",
      "splits|Splits|Run vs station balance healthy?",
      "load|Load|Combined training stress safe?",
      "recovery|Recovery|Sleep + soreness manageable?",
      "adherence|Adherence|Hitting both run + strength days?",
      "body|Body|Composition supporting hybrid demands?"
    ].join(";"),
    pillarsShort: "Perf;Split;Load;Recov;Adher;Body",
    metricKeys: "event_time,run_splits,station_times,acwr,wall_balls,bodyweight",
    position: 3
  },
  {
    id: "functional",
    name: "Functional fitness",
    short: "Functional",
    description: "CrossFit-style — benchmark WODs and capacity.",
    color: "#7A4D00",
    pillarsSpec: [
      "perf|Performance|Benchmark WODs improving?",
      "wods|WODs|Time-cap + AMRAP scores up?",
      "load|Load|Weekly stress in the safe band?",
      "recovery|Recovery|Sleep + soreness manageable?",
      "adherence|Adherence|Hitting class + accessory work?",
      "body|Body|Composition supporting GPP?"
    ].join(";"),
    pillarsShort: "Perf;WODs;Load;Recov;Adher;Body",
    metricKeys: "fran_time,grace_time,amrap_score,acwr,squat_e1rm,bodyweight",
    position: 4
  },
  {
    id: "team",
    name: "Team sports",
    short: "Team sport",
    description: "Basketball, soccer, hockey — availability first.",
    color: "#7A1E3F",
    pillarsSpec: [
      "perf|Performance|On-court output up?",
      "availability|Availability|Training availability green?",
      "load|Load|GPS / sRPE in the safe band?",
      "recovery|Recovery|Wellbeing + sleep healthy?",
      "adherence|Adherence|Hitting strength + conditioning?",
      "body|Body|Composition supporting position demands?"
    ].join(";"),
    pillarsShort: "Perf;Avail;Load;Recov;Adher;Body",
    metricKeys: "availability,sprint_count,jump_count,gps_load,squat_e1rm,bodyweight",
    position: 5
  },
  {
    id: "general",
    name: "General fitness",
    short: "General",
    description: "Beginners, longevity, health-first programming.",
    color: "#3A3A37",
    pillarsSpec: [
      "consistency|Consistency|Hitting weekly sessions?",
      "strength|Strength|Strength baselines moving?",
      "cardio|Cardio|Aerobic base improving?",
      "sleep|Sleep|Sleeping consistently well?",
      "mood|Mood|Energy + mood trending positive?",
      "body|Body|Composition trending the right way?"
    ].join(";"),
    pillarsShort: "Const;Str;Cardio;Sleep;Mood;Body",
    metricKeys: "sessions_per_week,steps,sleep_hours,rhr,squat_e1rm,bodyweight",
    position: 6
  }
];

const clientDisciplines: Record<string, string> = {
  "sarah-jones": "strength",
  "marcus-lee": "running",
  "priya-shah": "cycling",
  "dean-okafor": "general",
  "tom-reilly": "functional",
  "naomi-park": "hyrox",
  "jordan-reyes": "team",
  "mia-carter": "strength"
};

const exerciseDisciplines: Record<string, string[]> = {
  "back-squat": ["strength", "hyrox", "functional", "team", "general"],
  "front-squat": ["strength", "functional"],
  "bulgarian": ["strength", "team", "running", "general"],
  "rdl": ["strength", "hyrox", "functional", "team"],
  "conv-dl": ["strength", "functional"],
  "bench-press": ["strength", "team", "general"],
  "ohp": ["strength", "functional", "general"],
  "pull-up": ["strength", "functional", "hyrox", "general"],
  "barbell-row": ["strength", "team", "general"],
  "walking-lunge": ["strength", "running", "hyrox", "team"],
  "hanging-lr": ["strength", "functional", "general"],
  "calf-raise": ["strength", "running", "team"]
};

async function upsertDisciplines() {
  for (const d of disciplines) {
    await prisma.discipline.upsert({
      where: { id: d.id },
      update: d,
      create: d
    });
  }
}

// ─────────────────────────────────────────────────────────────────────────
// Synthetic training history → fuels the deterministic analytics engine
// (computed pillar tiles + priority queue). Deterministic per client id so
// demos are reproducible. No external calls, no LLM.
// ─────────────────────────────────────────────────────────────────────────
function hashSeed(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const clampInt = (n: number, lo = 1, hi = 5) => Math.max(lo, Math.min(hi, Math.round(n)));

type Story = {
  loadSpike?: number; // multiply the most recent 7 days' volume → ACWR risk
  recoveryDip?: boolean; // depress wellbeing in recent weeks
  pain?: boolean; // flag pain on the latest check-in
  reviewGapDays?: number; // omit check-ins newer than this many days → review due
  lowAdherence?: boolean; // fewer sessions in recent weeks
};
// Persona-preserving overrides. Everyone else trends healthy.
const STORIES: Record<string, Story> = {
  "sarah-jones": { loadSpike: 1.9, recoveryDip: true, pain: true },
  "priya-shah": { pain: true },
  "dean-okafor": { reviewGapDays: 17 },
  "jordan-reyes": { lowAdherence: true }
};

const DAY_MS_SEED = 24 * 60 * 60 * 1000;
const STRENGTH_LIKE = new Set(["strength", "general", "functional", "hyrox", "team"]);

async function seedClientHistory(clientId: string, disciplineId: string, c: any) {
  const rnd = mulberry32(hashSeed(clientId));
  const story = STORIES[clientId] ?? {};
  const now = Date.now();
  const weeks = 12;

  const lifts: Array<[string, number]> = (
    [
      ["Back Squat", c.squatE1RM ?? 0],
      ["Bench Press", c.benchE1RM ?? 0],
      ["Deadlift", c.deadliftE1RM ?? 0]
    ] as Array<[string, number]>
  ).filter(([, v]) => v > 0);
  if (lifts.length === 0) {
    const bw = c.bodyweight ?? 75;
    lifts.push(["Trap Bar Carry", bw], ["Goblet Squat", bw * 0.4], ["Row", bw * 0.5]);
  }

  const logs: any[] = [];
  const checkins: any[] = [];

  for (let w = 0; w < weeks; w++) {
    const weeksAgo = weeks - 1 - w; // 11 (oldest) → 0 (current week)
    const weekStartMs = now - (weeksAgo * 7 + 6) * DAY_MS_SEED;
    const isCurrent7d = weeksAgo === 0;
    const progress = 1 + 0.004 * w; // gentle upward ramp → Performance trends "good"

    let sessions = 3;
    if (story.lowAdherence && weeksAgo <= 3) sessions = 1;
    if (story.loadSpike && isCurrent7d) sessions = 4;

    const dayPattern = [0, 2, 4, 5, 1, 3]; // distinct training days within the week
    for (let s = 0; s < sessions; s++) {
      const completedAt = new Date(weekStartMs + dayPattern[s % dayPattern.length] * DAY_MS_SEED);
      const volMult = isCurrent7d && story.loadSpike ? story.loadSpike : 1;
      for (const [name, e1] of lifts) {
        const setsBase = STRENGTH_LIKE.has(disciplineId) ? 4 : 3;
        logs.push({
          clientId,
          completedAt,
          exerciseName: name,
          sets: Math.max(2, Math.round(setsBase * volMult)),
          reps: 5,
          loadKg: Math.round(e1 * 0.72 * progress),
          rpe: 7 + Math.round(rnd()),
          notes: null
        });
      }
    }

    const checkinMs = weekStartMs + 6 * DAY_MS_SEED;
    const daysAgo = (now - checkinMs) / DAY_MS_SEED;
    if (story.reviewGapDays && daysAgo < story.reviewGapDays) continue;

    const dip = story.recoveryDip && weeksAgo <= 2 ? 1.4 : 0;
    const jitter = () => (rnd() - 0.5) * 0.8;
    checkins.push({
      clientId,
      submittedAt: new Date(checkinMs),
      sleep: clampInt((c.wellbeing?.sleep ?? 4) - dip + jitter()),
      energy: clampInt((c.wellbeing?.energy ?? 4) - dip + jitter()),
      stress: clampInt((c.wellbeing?.stress ?? 3) + dip * 0.5 + jitter()),
      soreness: clampInt((c.wellbeing?.soreness ?? 3) + dip + jitter()),
      mood: clampInt((c.wellbeing?.mood ?? 4) - dip * 0.5 + jitter()),
      painFlag: story.pain === true && isCurrent7d,
      painNote: story.pain === true && isCurrent7d ? c.painNote ?? "Niggle reported." : null,
      reflection: null
    });
  }

  if (logs.length) await prisma.workoutLog.createMany({ data: logs });
  if (checkins.length) await prisma.checkin.createMany({ data: checkins });
}

// ─────────────────────────────────────────────────────────────────────────
// Structured program seed — ONE genuine program with a full tree
// (Program → ProgramWeek → ProgramBlock → ProgramExercise) plus an ACTIVE
// assignment to the demo client, so the program builder + workout logger have
// real content to render. Deterministic ids + find-or-create → idempotent on
// re-run. dayIndex convention is 0=Mon … 6=Sun.
// ─────────────────────────────────────────────────────────────────────────
const FOUNDATION_PROGRAM_ID = "foundation-strength";
const FOUNDATION_ASSIGNMENT_ID = "assign-sarah-foundation";
const FOUNDATION_WEEKS = 4;
const FOUNDATION_CURRENT_WEEK = 2; // resolves "today" to a real (or upcoming) block

// Per training-day block template. loadKg is a sensible starting weight that
// the per-week ramp nudges up; the workout logger overlays the client's own
// last-performance ghost on top of these prescriptions.
type SeedSet = { reps: number; repsMax?: number; load?: number; rpe?: number; note?: string };
type SeedExercise = {
  name: string;
  exerciseLibId?: string;
  sets: number;
  reps: number;
  loadKg?: number;
  rpe?: number;
  restSec?: number;
  notes?: string;
  // Richer prescription descriptors (additive). Omitted → schema defaults.
  loadMode?: string;
  repsMax?: number;
  tempo?: string;
  scheme?: string;
  groupId?: string;
  groupOrder?: number;
  // Per-set detail for scheme "per_set". Loads here ramp with the weekly
  // multiplier alongside flat loadKg.
  sets_detail?: SeedSet[];
  purpose?: string;
};
type SeedBlock = { dayIndex: number; name: string; focus?: string; exercises: SeedExercise[] };

// These blocks deliberately showcase every new prescription capability so the
// builder + logger UI agents (and the user) can see each scheme render:
//   • block.focus            — Lower A session-purpose cue
//   • tempo                  — Back Squat "31X1"
//   • per-set top-set+back-off (scheme="per_set", sets_detail) — Back Squat
//   • loadMode "rpe"         — Romanian Deadlift @ RPE
//   • superset (groupId + groupOrder, scheme="superset") — Barbell Row / Pull-up
//   • loadMode "pct1rm"      — Deadlift @ 80%
//   • purpose cues           — several exercises
const FOUNDATION_DAY_BLOCKS: SeedBlock[] = [
  {
    dayIndex: 0, // Monday — Lower (squat focus)
    name: "Lower A — Squat focus",
    focus: "Build squat strength + tendon resilience through controlled tempo.",
    exercises: [
      // Top-set + back-off, expressed per set. loadKg carries the heaviest set so
      // the flat fast-path stays sensible; sets_detail is authoritative for render.
      {
        name: "Back Squat",
        exerciseLibId: "back-squat",
        sets: 4,
        reps: 5,
        loadKg: 100,
        rpe: 8,
        restSec: 180,
        tempo: "31X1",
        scheme: "per_set",
        purpose: "Top single to express strength, then back-off volume to build it.",
        sets_detail: [
          { reps: 3, load: 100, rpe: 8, note: "Top set — leave 2 in the tank." },
          { reps: 6, load: 85, rpe: 7 },
          { reps: 6, load: 85, rpe: 7 },
          { reps: 6, load: 85, rpe: 8, note: "Last set — chase the rep, hold the tempo." }
        ]
      },
      {
        name: "Romanian Deadlift",
        exerciseLibId: "rdl",
        sets: 3,
        reps: 8,
        rpe: 7,
        restSec: 120,
        loadMode: "rpe",
        purpose: "Hamstring + posterior-chain strength; pick a load that lands at RPE 7."
      },
      { name: "Walking Lunge", exerciseLibId: "walking-lunge", sets: 3, reps: 10, loadKg: 20, rpe: 7, restSec: 90 },
      { name: "Hanging Leg Raise", exerciseLibId: "hanging-lr", sets: 3, reps: 12, rpe: 7, restSec: 60 }
    ]
  },
  {
    dayIndex: 2, // Wednesday — Upper (press focus)
    name: "Upper A — Press focus",
    focus: "Press strength up top, balanced with a back-off pull superset.",
    exercises: [
      { name: "Bench Press", exerciseLibId: "bench-press", sets: 4, reps: 5, loadKg: 60, rpe: 8, restSec: 180 },
      { name: "Overhead Press", exerciseLibId: "ohp", sets: 3, reps: 8, loadKg: 35, rpe: 7, restSec: 120 },
      // Antagonist superset: Barbell Row (A1) paired with Pull-up (A2).
      {
        name: "Barbell Row",
        exerciseLibId: "barbell-row",
        sets: 3,
        reps: 8,
        loadKg: 50,
        rpe: 7,
        restSec: 30,
        scheme: "superset",
        groupId: "upper-a-pull",
        groupOrder: 0,
        purpose: "Paired with pull-ups to balance pressing volume and save time."
      },
      {
        name: "Pull-up",
        exerciseLibId: "pull-up",
        sets: 3,
        reps: 8,
        rpe: 8,
        restSec: 90,
        notes: "Add band assist if needed.",
        scheme: "superset",
        groupId: "upper-a-pull",
        groupOrder: 1
      }
    ]
  },
  {
    dayIndex: 4, // Friday — Full body (deadlift focus)
    name: "Full Body B — Deadlift focus",
    focus: "Heavy hinge at a fixed percentage; technical work while fresh.",
    exercises: [
      {
        name: "Deadlift",
        exerciseLibId: "conv-dl",
        sets: 4,
        reps: 4,
        loadKg: 80,
        rpe: 8,
        restSec: 210,
        loadMode: "pct1rm",
        purpose: "Percentage-based work keeps the bar speed honest as you get stronger."
      },
      { name: "Front Squat", exerciseLibId: "front-squat", sets: 3, reps: 6, loadKg: 60, rpe: 7, restSec: 150 },
      { name: "Bench Press", exerciseLibId: "bench-press", sets: 3, reps: 8, loadKg: 55, rpe: 7, restSec: 120 },
      { name: "Calf Raise", exerciseLibId: "calf-raise", sets: 4, reps: 12, loadKg: 40, rpe: 7, restSec: 60 }
    ]
  }
];

const WEEK_NAMES = ["Week 1 — Base", "Week 2 — Build", "Week 3 — Peak", "Week 4 — Deload"];
// Per-week load multiplier (deload backs off in week 4).
const WEEK_LOAD_MULT = [1.0, 1.05, 1.1, 0.85];

async function seedFoundationProgram() {
  const coach = await prisma.coach.findUnique({ where: { email: "alex@metron.app" } });
  const client = await prisma.client.findUnique({ where: { id: "sarah-jones" } });
  if (!coach || !client) return; // demo coach/client not present → nothing to anchor to

  // Find-or-create the program shell (deterministic id → idempotent).
  await prisma.program.upsert({
    where: { id: FOUNDATION_PROGRAM_ID },
    update: {
      coachId: coach.id,
      name: "Foundation Strength",
      disciplineId: "strength",
      weeks: FOUNDATION_WEEKS,
      goal: "strength",
      level: "beginner",
      sessionsPerWeek: 3,
      summary: "4-week full-body strength base — squat, bench, deadlift focus across three sessions a week.",
      builtIn: false,
      draft: false,
      assigned: 1,
      sessions: FOUNDATION_WEEKS * FOUNDATION_DAY_BLOCKS.length,
      last: "Seeded program"
    },
    create: {
      id: FOUNDATION_PROGRAM_ID,
      coachId: coach.id,
      name: "Foundation Strength",
      disciplineId: "strength",
      weeks: FOUNDATION_WEEKS,
      goal: "strength",
      level: "beginner",
      sessionsPerWeek: 3,
      summary: "4-week full-body strength base — squat, bench, deadlift focus across three sessions a week.",
      builtIn: false,
      draft: false,
      assigned: 1,
      sessions: FOUNDATION_WEEKS * FOUNDATION_DAY_BLOCKS.length,
      last: "Seeded program",
      volCsv: csv([6, 7, 8, 5])
    }
  });

  // Rebuild the tree deterministically: clear existing weeks (cascade clears
  // blocks + exercises), then recreate. Nothing outside the subtree references
  // these ids, so this is safe and keeps the seed re-runnable.
  await prisma.programWeek.deleteMany({ where: { programId: FOUNDATION_PROGRAM_ID } });
  for (let w = 0; w < FOUNDATION_WEEKS; w++) {
    const weekIndex = w + 1;
    const mult = WEEK_LOAD_MULT[w] ?? 1;
    await prisma.programWeek.create({
      data: {
        programId: FOUNDATION_PROGRAM_ID,
        weekIndex,
        name: WEEK_NAMES[w] ?? `Week ${weekIndex}`,
        blocks: {
          create: FOUNDATION_DAY_BLOCKS.map((block, bi) => ({
            dayIndex: block.dayIndex,
            name: block.name,
            order: bi,
            focus: block.focus ?? null,
            exercises: {
              create: block.exercises.map((ex, ei) => {
                // Per-set loads ramp with the same weekly multiplier as flat loadKg.
                const setsJson = ex.sets_detail
                  ? JSON.stringify(
                      ex.sets_detail.map((s) => ({
                        ...s,
                        ...(s.load != null ? { load: Math.round(s.load * mult) } : {})
                      }))
                    )
                  : null;
                return {
                  name: ex.name,
                  exerciseLibId: ex.exerciseLibId ?? null,
                  sets: ex.sets,
                  reps: ex.reps,
                  loadKg: ex.loadKg != null ? Math.round(ex.loadKg * mult) : null,
                  rpe: ex.rpe ?? null,
                  restSec: ex.restSec ?? null,
                  notes: ex.notes ?? null,
                  order: ei,
                  loadMode: ex.loadMode ?? "kg",
                  repsMax: ex.repsMax ?? null,
                  tempo: ex.tempo ?? null,
                  scheme: ex.scheme ?? "straight",
                  groupId: ex.groupId ?? null,
                  groupOrder: ex.groupOrder ?? null,
                  setsJson,
                  purpose: ex.purpose ?? null
                };
              })
            }
          }))
        }
      }
    });
  }

  // ACTIVE assignment to Sarah (deterministic id → idempotent). Use a fresh
  // startedAt so this is the most-recent ACTIVE assignment the loader picks.
  await prisma.clientProgramAssignment.upsert({
    where: { id: FOUNDATION_ASSIGNMENT_ID },
    update: {
      clientId: "sarah-jones",
      programId: FOUNDATION_PROGRAM_ID,
      status: "ACTIVE",
      currentWeek: FOUNDATION_CURRENT_WEEK,
      startedAt: new Date()
    },
    create: {
      id: FOUNDATION_ASSIGNMENT_ID,
      clientId: "sarah-jones",
      programId: FOUNDATION_PROGRAM_ID,
      status: "ACTIVE",
      currentWeek: FOUNDATION_CURRENT_WEEK,
      startedAt: new Date()
    }
  });

  // Mirror onto the Client row so the existing home/profile UI stays consistent
  // with the active structured program.
  await prisma.client.update({
    where: { id: "sarah-jones" },
    data: {
      programName: "Foundation Strength",
      programWeek: FOUNDATION_CURRENT_WEEK,
      programWeeks: FOUNDATION_WEEKS
    }
  });

  console.log(
    `Foundation Strength seeded: program=${FOUNDATION_PROGRAM_ID}, ` +
      `assignment=${FOUNDATION_ASSIGNMENT_ID} (sarah-jones, week ${FOUNDATION_CURRENT_WEEK})`
  );
}

async function seedDemoCoach() {
  const email = coachInfo.email.toLowerCase();
  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    // already seeded
    return;
  }

  const passwordHash = await hashPassword("demo1234");
  const user = await prisma.user.create({
    data: {
      email,
      passwordHash,
      name: `${coachInfo.firstName} ${coachInfo.lastName}`,
      role: "COACH"
    }
  });

  const coach = await prisma.coach.create({
    data: {
      userId: user.id,
      name: user.name,
      email: user.email,
      bio: "Strength coach focused on the big three.",
      niches: "strength,running",
      timezone: "UTC"
    }
  });

  // Demo CLIENT user account — so the client portal (/c/*) can be tested with
  // real auth, not just the coach surface. Links to Sarah (the lead persona).
  const clientUser = await prisma.user.create({
    data: {
      email: "sarah@metron.app",
      passwordHash: await hashPassword("demo1234"),
      name: "Sarah Jones",
      role: "CLIENT"
    }
  });

  const strengthPillarOrder = ["perf", "onerm", "load", "adapt", "precision", "body"];
  for (const c of clients) {
    const disciplineId = clientDisciplines[c.id] ?? "strength";
    const discipline = disciplines.find((d) => d.id === disciplineId)!;
    const targetKeys = discipline.pillarsSpec.split(";").map((s) => s.split("|")[0]);
    const linkedUserId = c.id === "sarah-jones" ? clientUser.id : null;

    await prisma.client.create({
      data: {
        id: c.id,
        coachId: coach.id,
        userId: linkedUserId,
        disciplineId,
        name: c.name,
        programName: c.programName,
        programWeek: c.programWeek,
        programWeeks: c.programWeeks,
        primaryFlag: c.primaryFlag,
        lastCheckin: c.lastCheckin,
        squatE1RM: c.squatE1RM,
        benchE1RM: c.benchE1RM,
        deadliftE1RM: c.deadliftE1RM,
        acwr: c.acwr,
        pei: c.pei,
        bodyweight: c.bodyweight,
        bodyweightStart: c.bodyweightStart,
        bodyweightGoal: c.bodyweightGoal,
        completion: c.completion,
        goal: c.goal,
        acwrTrendCsv: csv(c.acwrTrend),
        bodyweightSeriesCsv: csv(c.bodyweightSeries),
        squatSeriesCsv: csv(c.squatSeries),
        reflection: c.reflection ?? null,
        painNote: c.painNote ?? null,
        sleep: c.wellbeing.sleep,
        energy: c.wellbeing.energy,
        stress: c.wellbeing.stress,
        soreness: c.wellbeing.soreness,
        mood: c.wellbeing.mood
      }
    });

    const sourcePillars = Object.entries(c.pillars);
    for (let i = 0; i < strengthPillarOrder.length; i++) {
      const srcKey = strengthPillarOrder[i];
      const dstKey = targetKeys[i] ?? srcKey;
      const src = sourcePillars.find(([k]) => k === srcKey)?.[1];
      if (!src) continue;
      await prisma.pillar.create({
        data: {
          clientId: c.id,
          key: dstKey,
          value: src.value,
          tone: src.tone,
          sub: src.sub
        }
      });
    }

    // Fuel the deterministic analytics engine with real time-series data.
    await seedClientHistory(c.id, disciplineId, c);
  }

  for (const p of priorities) {
    await prisma.priority.create({
      data: {
        clientId: p.clientId,
        severity: p.severity,
        flag: p.flag,
        headline: p.headline,
        detail: p.detail,
        sparkCsv: p.spark ? csv(p.spark) : null,
        since: p.since
      }
    });
  }

  for (const p of programs) {
    await prisma.program.create({
      data: {
        id: p.id,
        coachId: coach.id,
        disciplineId: "strength",
        name: p.name,
        weeks: p.weeks,
        assigned: p.assigned,
        sessions: p.sessions,
        last: p.last,
        draft: p.draft ?? false,
        builtIn: false,
        volCsv: csv(p.vol)
      }
    });
  }
  for (const p of templates) {
    await prisma.program.create({
      data: {
        id: p.id,
        coachId: coach.id,
        disciplineId: "strength",
        name: p.name,
        weeks: p.weeks,
        assigned: p.assigned,
        sessions: p.sessions,
        last: p.last,
        draft: p.draft ?? false,
        builtIn: true,
        volCsv: csv(p.vol)
      }
    });
  }

  // Sarah's ACTIVE assignment + its mirrored Client fields are owned by
  // seedFoundationProgram() (called from main after this), which assigns the
  // genuine structured "Foundation Strength" program. Keeping a single ACTIVE
  // assignment avoids ambiguity for getTodaysSession().

  for (const e of exercises) {
    await prisma.exerciseLib.create({
      data: {
        id: e.id,
        name: e.name,
        muscle: e.muscle,
        equip: e.equip,
        pattern: e.pattern,
        usage: e.usage,
        favorite: e.favorite ?? false,
        disciplinesCsv: (exerciseDisciplines[e.id] ?? []).join(",")
      }
    });
  }

  for (const ev of calendar) {
    await prisma.calendarEvent.create({
      data: {
        id: ev.id,
        coachId: coach.id,
        day: ev.day,
        start: ev.start * 60,
        duration: ev.duration * 60,
        title: ev.title,
        sub: ev.sub ?? null,
        color: ev.color ?? null,
        clientId: ev.clientId ?? null,
        kind: ev.kind,
        status: ev.status ?? null
      }
    });
  }

  for (const s of services) {
    await prisma.service.create({
      data: {
        id: s.id,
        coachId: coach.id,
        name: s.name,
        duration: s.duration,
        price: s.price ?? null,
        bookable: s.bookable,
        approval: s.approval,
        weeklyCap: s.weeklyCap ?? null
      }
    });
  }

  for (const t of threads) {
    await prisma.thread.create({
      data: {
        id: t.id,
        clientId: t.clientId,
        lastMessage: t.lastMessage,
        lastFromMe: t.lastFromMe,
        time: t.time,
        unread: t.unread,
        pinned: t.pinned ?? false,
        checkin: t.checkin ?? false
      }
    });
  }
  for (const [threadId, msgs] of Object.entries(messages)) {
    for (const m of msgs) {
      await prisma.message.create({
        data: {
          id: m.id,
          threadId,
          fromMe: m.fromMe,
          text: m.text,
          time: m.time
        }
      });
    }
  }

  console.log(`Demo coach seeded: ${email} / demo1234`);
}

async function main() {
  await upsertDisciplines();

  const seedDemo = process.env.SEED_DEMO !== "0";
  if (seedDemo) {
    await seedDemoCoach();
    // Idempotent — safe to run on a fresh or already-seeded DB.
    await seedFoundationProgram();
  } else {
    console.log("Skipping demo seed (SEED_DEMO=0)");
  }

  console.log("seed complete");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
