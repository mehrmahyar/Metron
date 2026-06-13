import type {
  CalendarEvent,
  Client,
  Exercise,
  Message,
  Priority,
  Program,
  Service,
  Thread
} from "./types";

export const coach = {
  firstName: "Alex",
  lastName: "Chen",
  email: "alex@metron.app"
};

export const clients: Client[] = [
  {
    id: "sarah-jones",
    name: "Sarah Jones",
    programName: "Hypertrophy block",
    programWeek: 4,
    programWeeks: 8,
    primaryFlag: "risk",
    lastCheckin: "Sun",
    squatE1RM: 183,
    benchE1RM: 122.5,
    deadliftE1RM: 210,
    acwr: 1.52,
    pei: 3.4,
    bodyweight: 70.0,
    bodyweightStart: 72.4,
    bodyweightGoal: 68.5,
    completion: 74,
    goal: "Get stronger on the big three",
    acwrTrend: [0.95, 1.02, 1.08, 1.12, 1.18, 1.34, 1.52],
    bodyweightSeries: [72.4, 72.0, 71.6, 71.4, 71.0, 70.7, 70.3, 70.0],
    squatSeries: [165, 167, 168, 170, 172, 174, 176, 178, 180, 181, 182, 183],
    pillars: {
      perf: { value: "+6%", tone: "good", sub: "e1RM 8w" },
      onerm: { value: "183kg", tone: "good", sub: "Squat est." },
      load: { value: "1.52", tone: "risk", sub: "ACWR" },
      adapt: { value: "3.4", tone: "warn", sub: "PEI −5%" },
      precision: { value: "74%", tone: "good", sub: "On plan" },
      body: { value: "−1.8kg", tone: "good", sub: "7d avg" }
    },
    reflection:
      "Hit a heavy 3 on squat, felt good but woke up tight. Some twinge in the left knee on the last set.",
    painNote: "Left knee, twinge on the last squat set. 3/10.",
    wellbeing: { sleep: 4, energy: 3, stress: 3, soreness: 2, mood: 4 }
  },
  {
    id: "marcus-lee",
    name: "Marcus Lee",
    programName: "Strength block",
    programWeek: 6,
    programWeeks: 8,
    primaryFlag: "warn",
    lastCheckin: "Sun",
    squatE1RM: 205,
    benchE1RM: 145,
    deadliftE1RM: 235,
    acwr: 1.38,
    pei: 2.8,
    bodyweight: 84.2,
    bodyweightStart: 85.6,
    bodyweightGoal: 84,
    completion: 88,
    goal: "Hit 220kg squat",
    acwrTrend: [1.18, 1.22, 1.25, 1.28, 1.32, 1.36, 1.38],
    bodyweightSeries: [85.6, 85.4, 85.0, 84.8, 84.6, 84.5, 84.3, 84.2],
    squatSeries: [185, 188, 191, 194, 197, 200, 202, 203, 204, 204, 205, 205],
    pillars: {
      perf: { value: "+3%", tone: "good", sub: "8w" },
      onerm: { value: "205kg", tone: "good", sub: "Squat est." },
      load: { value: "1.38", tone: "warn", sub: "ACWR" },
      adapt: { value: "2.8", tone: "warn", sub: "PEI −8%" },
      precision: { value: "88%", tone: "good", sub: "On plan" },
      body: { value: "−1.4kg", tone: "good", sub: "7d avg" }
    },
    reflection: "Energy is dipping mid-week. Same volume but harder.",
    wellbeing: { sleep: 3, energy: 2, stress: 3, soreness: 3, mood: 3 }
  },
  {
    id: "priya-shah",
    name: "Priya Shah",
    programName: "Off-season",
    programWeek: 2,
    programWeeks: 12,
    primaryFlag: "warn",
    lastCheckin: "Sun",
    squatE1RM: 102,
    benchE1RM: 65,
    deadliftE1RM: 125,
    acwr: 1.31,
    pei: 3.8,
    bodyweight: 62.4,
    bodyweightStart: 62.0,
    bodyweightGoal: 64.0,
    completion: 80,
    goal: "Build base capacity",
    acwrTrend: [1.05, 1.08, 1.12, 1.18, 1.24, 1.28, 1.31],
    bodyweightSeries: [62.0, 62.1, 62.2, 62.3, 62.3, 62.4, 62.4, 62.4],
    squatSeries: [90, 92, 94, 96, 97, 99, 100, 101, 101, 102, 102, 102],
    pillars: {
      perf: { value: "+4%", tone: "good", sub: "8w" },
      onerm: { value: "102kg", tone: "good", sub: "Squat est." },
      load: { value: "1.31", tone: "warn", sub: "ACWR" },
      adapt: { value: "3.8", tone: "good", sub: "PEI stable" },
      precision: { value: "80%", tone: "good", sub: "On plan" },
      body: { value: "+0.4kg", tone: "good", sub: "7d avg" }
    },
    reflection: "Pain note: left knee, 3/10. First mention this block.",
    painNote: "Left knee, 3/10",
    wellbeing: { sleep: 4, energy: 4, stress: 2, soreness: 3, mood: 4 }
  },
  {
    id: "dean-okafor",
    name: "Dean Okafor",
    programName: "GPP",
    programWeek: 1,
    programWeeks: 6,
    primaryFlag: "info",
    lastCheckin: "Sun",
    squatE1RM: 120,
    benchE1RM: 80,
    deadliftE1RM: 140,
    acwr: 1.05,
    pei: 4.2,
    bodyweight: 78.0,
    bodyweightStart: 78.0,
    bodyweightGoal: 76.0,
    completion: 100,
    goal: "Get moving again",
    acwrTrend: [0.95, 0.97, 1.0, 1.02, 1.04, 1.05, 1.05],
    bodyweightSeries: [78.0, 78.0, 78.1, 78.0, 78.0, 77.9, 78.0, 78.0],
    squatSeries: [110, 112, 114, 115, 116, 118, 119, 120, 120, 120, 120, 120],
    pillars: {
      perf: { value: "—", tone: "muted", sub: "Just started" },
      onerm: { value: "120kg", tone: "good", sub: "Squat est." },
      load: { value: "1.05", tone: "good", sub: "ACWR" },
      adapt: { value: "4.2", tone: "good", sub: "Fresh" },
      precision: { value: "100%", tone: "good", sub: "On plan" },
      body: { value: "0kg", tone: "muted", sub: "7d avg" }
    },
    reflection: "First check-in: wellbeing 4.2 · sleep 7h · 3 sessions logged.",
    wellbeing: { sleep: 4, energy: 4, stress: 3, soreness: 2, mood: 5 }
  },
  {
    id: "tom-reilly",
    name: "Tom Reilly",
    programName: "Hypertrophy block",
    programWeek: 4,
    programWeeks: 8,
    primaryFlag: "risk",
    lastCheckin: "Sat",
    squatE1RM: 192,
    benchE1RM: 132,
    deadliftE1RM: 220,
    acwr: 1.48,
    pei: 3.0,
    bodyweight: 82.0,
    bodyweightStart: 80.0,
    bodyweightGoal: 84.0,
    completion: 92,
    goal: "Add 5kg lean mass",
    acwrTrend: [1.15, 1.2, 1.25, 1.32, 1.4, 1.45, 1.48],
    bodyweightSeries: [80, 80.2, 80.5, 80.9, 81.2, 81.6, 81.8, 82.0],
    squatSeries: [175, 178, 181, 184, 186, 188, 189, 190, 191, 191, 192, 192],
    pillars: {
      perf: { value: "+5%", tone: "good", sub: "8w" },
      onerm: { value: "192kg", tone: "good", sub: "Squat est." },
      load: { value: "1.48", tone: "risk", sub: "ACWR" },
      adapt: { value: "3.0", tone: "warn", sub: "PEI flat" },
      precision: { value: "92%", tone: "good", sub: "On plan" },
      body: { value: "+2kg", tone: "good", sub: "7d avg" }
    },
    reflection: "Pushing hard. Squat feels heavy.",
    wellbeing: { sleep: 3, energy: 3, stress: 3, soreness: 4, mood: 4 }
  },
  {
    id: "naomi-park",
    name: "Naomi Park",
    programName: "Strength block",
    programWeek: 3,
    programWeeks: 6,
    primaryFlag: "warn",
    lastCheckin: "Sun",
    squatE1RM: 138,
    benchE1RM: 84,
    deadliftE1RM: 160,
    acwr: 1.34,
    pei: 3.5,
    bodyweight: 65.4,
    bodyweightStart: 65.0,
    bodyweightGoal: 65.0,
    completion: 90,
    goal: "Get squat to 150",
    acwrTrend: [1.1, 1.14, 1.2, 1.24, 1.28, 1.31, 1.34],
    bodyweightSeries: [65.0, 65.1, 65.2, 65.3, 65.3, 65.4, 65.4, 65.4],
    squatSeries: [125, 127, 129, 131, 133, 134, 135, 136, 137, 138, 138, 138],
    pillars: {
      perf: { value: "+2%", tone: "good", sub: "8w" },
      onerm: { value: "138kg", tone: "good", sub: "Squat est." },
      load: { value: "1.34", tone: "warn", sub: "ACWR" },
      adapt: { value: "3.5", tone: "good", sub: "PEI stable" },
      precision: { value: "90%", tone: "good", sub: "On plan" },
      body: { value: "+0.4kg", tone: "good", sub: "7d avg" }
    },
    reflection: "Strain trending up. Trying to manage week-to-week.",
    wellbeing: { sleep: 3, energy: 3, stress: 3, soreness: 3, mood: 4 }
  },
  {
    id: "jordan-reyes",
    name: "Jordan Reyes",
    programName: "GPP",
    programWeek: 5,
    programWeeks: 6,
    primaryFlag: "warn",
    lastCheckin: "Fri",
    squatE1RM: 110,
    benchE1RM: 72,
    deadliftE1RM: 145,
    acwr: 1.22,
    pei: 3.6,
    bodyweight: 70.0,
    bodyweightStart: 70.0,
    bodyweightGoal: 70.0,
    completion: 84,
    goal: "Stay consistent",
    acwrTrend: [1.0, 1.05, 1.1, 1.14, 1.18, 1.2, 1.22],
    bodyweightSeries: [70, 70, 70, 70.1, 70, 70, 70, 70],
    squatSeries: [100, 102, 103, 104, 106, 107, 108, 109, 110, 110, 110, 110],
    pillars: {
      perf: { value: "+1%", tone: "muted", sub: "Flat" },
      onerm: { value: "110kg", tone: "good", sub: "Squat est." },
      load: { value: "1.22", tone: "warn", sub: "ACWR" },
      adapt: { value: "3.6", tone: "good", sub: "PEI stable" },
      precision: { value: "84%", tone: "good", sub: "On plan" },
      body: { value: "0kg", tone: "muted", sub: "7d avg" }
    },
    reflection: "Schedule was rough. Trying to get back on track.",
    wellbeing: { sleep: 3, energy: 3, stress: 4, soreness: 2, mood: 3 }
  },
  {
    id: "mia-carter",
    name: "Mia Carter",
    programName: "Hypertrophy block",
    programWeek: 7,
    programWeeks: 8,
    primaryFlag: "good",
    lastCheckin: "Sun",
    squatE1RM: 132,
    benchE1RM: 78,
    deadliftE1RM: 158,
    acwr: 0.98,
    pei: 4.0,
    bodyweight: 64.0,
    bodyweightStart: 65.0,
    bodyweightGoal: 64.0,
    completion: 96,
    goal: "Body recomp",
    acwrTrend: [0.92, 0.94, 0.96, 0.97, 0.98, 0.98, 0.98],
    bodyweightSeries: [65, 64.8, 64.6, 64.4, 64.2, 64.1, 64.0, 64.0],
    squatSeries: [120, 122, 124, 125, 126, 128, 129, 130, 131, 132, 132, 132],
    pillars: {
      perf: { value: "+4%", tone: "good", sub: "8w" },
      onerm: { value: "132kg", tone: "good", sub: "Squat est." },
      load: { value: "0.98", tone: "good", sub: "ACWR" },
      adapt: { value: "4.0", tone: "good", sub: "PEI stable" },
      precision: { value: "96%", tone: "good", sub: "On plan" },
      body: { value: "−1kg", tone: "good", sub: "7d avg" }
    },
    reflection: "Best week so far. Sleeping well, lifts moving.",
    wellbeing: { sleep: 5, energy: 4, stress: 2, soreness: 2, mood: 5 }
  }
];

export const priorities: Priority[] = [
  {
    clientId: "sarah-jones",
    severity: "risk",
    flag: "Load risk",
    headline: "ACWR 1.52 — up 28% week-over-week",
    detail: "Volume jumped on Tue + Thu. Squat sets hit RPE 9.5×3.",
    spark: [1.05, 1.1, 1.2, 1.18, 1.3, 1.35, 1.52],
    since: "2h"
  },
  {
    clientId: "marcus-lee",
    severity: "warn",
    flag: "Adaptation",
    headline: "PEI down 8% over 3 weeks",
    detail: "Fatigue creeping. Same volume, more session RPE.",
    spark: [3.4, 3.3, 3.2, 3.1, 3.0, 2.9, 2.8],
    since: "5h"
  },
  {
    clientId: "priya-shah",
    severity: "warn",
    flag: "Check-in",
    headline: "Pain note: left knee, 3/10",
    detail: "First mention this block. Lower-body Wed is loaded.",
    since: "yesterday"
  },
  {
    clientId: "dean-okafor",
    severity: "info",
    flag: "Review due",
    headline: "First check-in submitted",
    detail: "Wellbeing 4.2 · sleep 7h · 3 sessions logged.",
    since: "yesterday"
  }
];

export const programs: Program[] = [
  {
    id: "hypertrophy-block",
    name: "Hypertrophy block — Sarah/Tom",
    weeks: 8,
    assigned: 4,
    sessions: 24,
    last: "Edited 2h ago",
    vol: [4, 6, 5, 7, 8, 6, 9, 8]
  },
  {
    id: "off-season-strength",
    name: "Off-season strength",
    weeks: 12,
    assigned: 2,
    sessions: 36,
    last: "Edited yesterday",
    vol: [3, 4, 5, 6, 7, 7, 6, 8, 9, 8, 7, 9]
  },
  {
    id: "intro-barbell",
    name: "Intro to barbell",
    weeks: 6,
    assigned: 1,
    sessions: 18,
    last: "Edited Mon",
    vol: [2, 3, 3, 4, 5, 5]
  },
  {
    id: "bench-spec",
    name: "Bench specialization",
    weeks: 6,
    assigned: 0,
    sessions: 18,
    last: "Draft · never assigned",
    draft: true,
    vol: [3, 4, 5, 6, 7, 8]
  }
];

export const templates: Program[] = [
  { id: "novice-5x5", name: "Novice 5×5 Linear", weeks: 8, assigned: 0, sessions: 24, last: "Built-in", builtIn: true, vol: [3, 4, 5, 6, 7, 8, 9, 10] },
  { id: "ppl-hyp", name: "Push/Pull/Legs Hypertrophy", weeks: 12, assigned: 0, sessions: 72, last: "Built-in", builtIn: true, vol: [5, 6, 7, 8, 9, 10, 11, 10, 9, 10, 11, 12] },
  { id: "upper-lower", name: "Upper/Lower Split", weeks: 8, assigned: 0, sessions: 32, last: "Built-in", builtIn: true, vol: [4, 5, 6, 7, 8, 8, 9, 10] },
  { id: "squat-focus", name: "Strength — Squat focus", weeks: 6, assigned: 0, sessions: 24, last: "Built-in", builtIn: true, vol: [4, 5, 6, 7, 8, 9] }
];

export const exercises: Exercise[] = [
  { id: "back-squat", name: "Back squat", muscle: "Quads · glutes", equip: "Barbell", pattern: "Squat", usage: 32, favorite: true },
  { id: "front-squat", name: "Front squat", muscle: "Quads · core", equip: "Barbell", pattern: "Squat", usage: 12 },
  { id: "bulgarian", name: "Bulgarian split squat", muscle: "Quads · glutes", equip: "DB · bench", pattern: "Squat", usage: 18 },
  { id: "rdl", name: "Romanian deadlift", muscle: "Hams · glutes", equip: "Barbell", pattern: "Hinge", usage: 24, favorite: true },
  { id: "conv-dl", name: "Conventional deadlift", muscle: "Posterior chain", equip: "Barbell", pattern: "Hinge", usage: 19 },
  { id: "bench-press", name: "Bench press", muscle: "Chest · triceps", equip: "Barbell", pattern: "Push", usage: 27, favorite: true },
  { id: "ohp", name: "Overhead press", muscle: "Shoulders · triceps", equip: "Barbell", pattern: "Push", usage: 14 },
  { id: "pull-up", name: "Pull-up", muscle: "Lats · biceps", equip: "Bodyweight", pattern: "Pull", usage: 22 },
  { id: "barbell-row", name: "Barbell row", muscle: "Lats · mid back", equip: "Barbell", pattern: "Pull", usage: 15 },
  { id: "walking-lunge", name: "Walking lunge", muscle: "Quads · glutes", equip: "DB", pattern: "Squat", usage: 16 },
  { id: "hanging-lr", name: "Hanging leg raise", muscle: "Core", equip: "Bar", pattern: "Core", usage: 12 },
  { id: "calf-raise", name: "Calf raise", muscle: "Calves", equip: "Smith / DB", pattern: "Squat", usage: 9 }
];

export const calendar: CalendarEvent[] = [
  { id: "ev-1", day: 0, start: 8, duration: 1, title: "Sarah J.", sub: "Strength · 60m", color: "#8B5A2B", clientId: "sarah-jones", kind: "session", status: "confirmed" },
  { id: "ev-2", day: 0, start: 10, duration: 1, title: "Marcus L.", sub: "Strength · 60m", color: "#2A6F6B", clientId: "marcus-lee", kind: "session", status: "confirmed" },
  { id: "ev-3", day: 1, start: 7, duration: 1, title: "Naomi P.", sub: "Form · 45m", color: "#5B5BB3", clientId: "naomi-park", kind: "session", status: "confirmed" },
  { id: "ev-4", day: 2, start: 8, duration: 1, title: "Sarah J.", sub: "Strength · 60m", color: "#8B5A2B", clientId: "sarah-jones", kind: "session", status: "confirmed" },
  { id: "ev-5", day: 2, start: 15, duration: 1, title: "Block: admin", sub: "1h", color: "#9A4A6B", kind: "block" },
  { id: "ev-6", day: 3, start: 9, duration: 1, title: "Priya S.", sub: "Form · 45m", color: "#4A6B9A", clientId: "priya-shah", kind: "session", status: "pending" },
  { id: "ev-7", day: 4, start: 8, duration: 1, title: "Sarah J.", sub: "Strength · 60m", color: "#8B5A2B", clientId: "sarah-jones", kind: "session", status: "confirmed" },
  { id: "ev-8", day: 4, start: 12, duration: 1, title: "Tom R.", sub: "Strength · 60m", color: "#6B9A4A", clientId: "tom-reilly", kind: "session", status: "confirmed" }
];

export const services: Service[] = [
  { id: "1on1", name: "1-on-1 strength session", duration: 60, price: 80, bookable: true, approval: false, weeklyCap: 12 },
  { id: "form-check", name: "Form check (video)", duration: 30, bookable: true, approval: true },
  { id: "checkin-call", name: "Weekly check-in call", duration: 20, bookable: true, approval: false, weeklyCap: 6 },
  { id: "intro", name: "Free intro consult", duration: 30, price: 0, bookable: true, approval: false, weeklyCap: 2 }
];

export const threads: Thread[] = [
  { id: "t-sarah", clientId: "sarah-jones", lastMessage: "Knee felt a bit tight today, want me to push through?", lastFromMe: false, time: "2h", unread: 2, pinned: true, checkin: true },
  { id: "t-marcus", clientId: "marcus-lee", lastMessage: "Cool, deload Friday.", lastFromMe: true, time: "5h", unread: 0 },
  { id: "t-priya", clientId: "priya-shah", lastMessage: "Submitted my check-in — also the knee thing", lastFromMe: false, time: "yesterday", unread: 1, checkin: true },
  { id: "t-dean", clientId: "dean-okafor", lastMessage: "Logged session #3 — feeling great", lastFromMe: false, time: "yesterday", unread: 1 },
  { id: "t-tom", clientId: "tom-reilly", lastMessage: "Hit a PB on bench!", lastFromMe: false, time: "Sat", unread: 0 },
  { id: "t-mia", clientId: "mia-carter", lastMessage: "Thanks for the program update.", lastFromMe: false, time: "Fri", unread: 0 }
];

export const messages: Record<string, Message[]> = {
  "t-sarah": [
    { id: "m1", threadId: "t-sarah", fromMe: true, text: "How'd squat day go?", time: "Sun 9:12pm" },
    { id: "m2", threadId: "t-sarah", fromMe: false, text: "Hit a heavy 3 on squat. Felt good but woke up tight.", time: "Sun 9:45pm" },
    { id: "m3", threadId: "t-sarah", fromMe: false, text: "Knee felt a bit tight today, want me to push through?", time: "Mon 7:14am" }
  ]
};

export const pillarsList = [
  { key: "perf", label: "Performance", icon: "TrendUp", question: "Is the work getting easier or harder?" },
  { key: "onerm", label: "1RMs", icon: "Dumbbell", question: "Are the lifts moving up?" },
  { key: "load", label: "Load risk", icon: "Alert", question: "Is volume safe to ramp?" },
  { key: "adapt", label: "Adaptation", icon: "Activity", question: "How is the body adapting?" },
  { key: "precision", label: "Precision", icon: "Target", question: "Are we executing the plan?" },
  { key: "body", label: "Body", icon: "User", question: "Is body composition trending?" }
] as const;

export function clientById(id: string) {
  return clients.find((c) => c.id === id);
}

export function programById(id: string) {
  return [...programs, ...templates].find((p) => p.id === id);
}

export function exerciseById(id: string) {
  return exercises.find((e) => e.id === id);
}
