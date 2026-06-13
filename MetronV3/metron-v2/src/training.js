/* METRON — training model. Grounded in how TrueCoach / Hevy Coach / TrainingPeaks
   structure plans: sessions are ordered BLOCKS (warm-up → main → accessory →
   conditioning → cool-down). Each strength item carries set rows with reps /
   load / RPE + tempo + rest + coaching note; supersets group items; endurance
   items are interval/steady steps with duration + target zone. */
window.TRAINING = (function () {

  /* ── Exercise library: rich, professional metadata ── */
  const EX = {
    "back-squat": { name: "Back squat", pattern: "Squat", equipment: "Barbell", difficulty: 3,
      primary: ["Quadriceps", "Glutes"], secondary: ["Adductors", "Spinal erectors"],
      cues: ["Brace 360° before unracking", "Break at hips and knees together", "Drive the floor away, knees track over toes"],
      faults: ["Knees cave in (valgus)", "Heels lift / weight shifts forward"],
      rx: "4×5 @ RPE 7–8", tags: ["strength", "hyrox", "functional"] },
    "front-squat": { name: "Front squat", pattern: "Squat", equipment: "Barbell", difficulty: 3,
      primary: ["Quadriceps"], secondary: ["Upper back", "Core"],
      cues: ["High elbows, bar on shelf of delts", "Stay tall through the torso", "Full-depth, controlled descent"],
      faults: ["Elbows drop, bar rolls forward", "Torso pitches forward out of the hole"],
      rx: "4×6 @ RPE 7", tags: ["strength", "functional"] },
    "romanian-deadlift": { name: "Romanian deadlift", pattern: "Hinge", equipment: "Barbell", difficulty: 2,
      primary: ["Hamstrings", "Glutes"], secondary: ["Spinal erectors", "Lats"],
      cues: ["Soft knees, push hips back", "Bar travels close to the legs", "Feel the hamstring stretch, then drive hips through"],
      faults: ["Rounding the lower back", "Turning it into a squat"],
      rx: "3×8 @ RPE 7", tags: ["strength"] },
    "deadlift": { name: "Conventional deadlift", pattern: "Hinge", equipment: "Barbell", difficulty: 3,
      primary: ["Glutes", "Hamstrings"], secondary: ["Lats", "Spinal erectors", "Traps"],
      cues: ["Wedge into the bar, take out the slack", "Push the floor away", "Lock hips and knees together at the top"],
      faults: ["Hips shoot up early", "Bar drifts away from shins"],
      rx: "3×3 @ RPE 8", tags: ["strength"] },
    "bench-press": { name: "Bench press", pattern: "Push", equipment: "Barbell", difficulty: 2,
      primary: ["Pectorals"], secondary: ["Front delts", "Triceps"],
      cues: ["Retract & set shoulder blades", "Touch low on the sternum", "Drive feet into floor, press in an arc back over shoulders"],
      faults: ["Flaring elbows to 90°", "Bouncing off the chest"],
      rx: "4×6 @ RPE 7", tags: ["strength"] },
    "overhead-press": { name: "Overhead press", pattern: "Push", equipment: "Barbell", difficulty: 2,
      primary: ["Front delts"], secondary: ["Triceps", "Upper chest"],
      cues: ["Squeeze glutes, ribs down", "Bar path past the chin then through", "Finish with biceps by the ears"],
      faults: ["Leaning back / over-arching", "Pressing around the face"],
      rx: "3×8 @ RPE 7", tags: ["strength", "functional"] },
    "pull-up": { name: "Pull-up", pattern: "Pull", equipment: "Bodyweight", difficulty: 2,
      primary: ["Lats"], secondary: ["Biceps", "Mid-back"],
      cues: ["Start from a dead hang", "Pull elbows down to the ribs", "Chin clears the bar, control the descent"],
      faults: ["Kipping when strict is prescribed", "Half range of motion"],
      rx: "3×AMRAP", tags: ["functional", "general", "strength"] },
    "walking-lunge": { name: "Walking lunge", pattern: "Lunge", equipment: "Dumbbell", difficulty: 1,
      primary: ["Quadriceps", "Glutes"], secondary: ["Hamstrings", "Calves"],
      cues: ["Long stride, vertical shin", "Back knee gently kisses the floor", "Push through the front heel"],
      faults: ["Front knee collapses inward", "Short, choppy steps"],
      rx: "3×10 / leg", tags: ["strength", "functional", "general"] },
    "leg-curl": { name: "Seated leg curl", pattern: "Isolation", equipment: "Machine", difficulty: 1,
      primary: ["Hamstrings"], secondary: [],
      cues: ["Pin hips to the pad", "Squeeze through full flexion", "Slow 2s eccentric"],
      faults: ["Hips lifting off the pad", "Using momentum"],
      rx: "3×12 @ RPE 8", tags: ["strength"] },
    "hanging-knee-raise": { name: "Hanging knee raise", pattern: "Core", equipment: "Bodyweight", difficulty: 2,
      primary: ["Hip flexors", "Abdominals"], secondary: ["Forearms"],
      cues: ["No swing — control the start", "Curl the pelvis under at the top", "Lower with a 2s tempo"],
      faults: ["Swinging for momentum", "Only raising the knees, no posterior pelvic tilt"],
      rx: "3×12", tags: ["strength", "functional"] },
    "wall-ball": { name: "Wall ball", pattern: "Squat", equipment: "Med ball", difficulty: 1,
      primary: ["Quadriceps", "Shoulders"], secondary: ["Glutes", "Triceps"],
      cues: ["Full squat depth each rep", "Use leg drive to launch the ball", "Catch soft, descend straight into the next rep"],
      faults: ["Cutting squat depth", "Arms-only throw"],
      rx: "Target 10' / 9'", tags: ["hyrox", "functional"] },
    "ski-erg": { name: "SkiErg", pattern: "Pull", equipment: "Erg", difficulty: 1,
      primary: ["Lats", "Core"], secondary: ["Triceps", "Hamstrings"],
      cues: ["Hinge and crunch through the pull", "Full extension at the top", "Drive elbows past the hips"],
      faults: ["Arms-only, no hip hinge", "Short, frantic strokes"],
      rx: "By distance / cals", tags: ["hyrox"] },
    "sled-push": { name: "Sled push", pattern: "Carry", equipment: "Sled", difficulty: 2,
      primary: ["Quadriceps", "Glutes"], secondary: ["Calves", "Core"],
      cues: ["Low body angle, arms long", "Powerful, choppy steps", "Constant tension — don't let it stall"],
      faults: ["Standing too upright", "Letting the sled stop between drives"],
      rx: "By distance", tags: ["hyrox", "functional"] },
    "tempo-run": { name: "Tempo run", pattern: "Run", equipment: "—", difficulty: 2,
      primary: ["Aerobic system"], secondary: ["Legs"],
      cues: ["\u201cComfortably hard\u201d — controlled discomfort", "Relaxed shoulders and jaw", "Even splits across the rep"],
      faults: ["Starting too fast and fading", "Drifting above threshold"],
      rx: "By time @ threshold", tags: ["running"] },
    "easy-run": { name: "Easy run", pattern: "Run", equipment: "—", difficulty: 1,
      primary: ["Aerobic base"], secondary: [],
      cues: ["Conversational — Zone 2", "Nose-breathing pace", "Land under your hips, quick cadence"],
      faults: ["Running easy days too hard", "Overstriding"],
      rx: "By time @ Z2", tags: ["running"] },
    "z2-ride": { name: "Endurance ride", pattern: "Bike", equipment: "Bike", difficulty: 1,
      primary: ["Aerobic base"], secondary: ["Legs"],
      cues: ["Steady Zone 2 power", "Smooth, round pedal stroke", "Cadence 85–95 rpm"],
      faults: ["Surging over zone on climbs", "Coasting too much"],
      rx: "By time @ Z2", tags: ["cycling"] },
    "sweet-spot": { name: "Sweet-spot intervals", pattern: "Bike", equipment: "Bike", difficulty: 2,
      primary: ["Aerobic / threshold"], secondary: ["Legs"],
      cues: ["Hold 88–93% FTP", "Stay seated, steady cadence", "Even power, don't spike"],
      faults: ["Going too hard early", "Power sagging late in the rep"],
      rx: "By time @ 88–93% FTP", tags: ["cycling"] },
  };

  /* ── helper builders ── */
  const set = (kind, reps, load, rpe) => ({ kind, reps, load, rpe });
  const work = (n, reps, load, rpe) => Array.from({ length: n }, () => set("work", reps, load, rpe));

  /* ── Sessions: ordered blocks ── */
  const S = {
    "hyp-lower-a": {
      name: "Lower A — Squat focus", discipline: "strength", focus: "Squat", durationMin: 62, intensity: "RPE 7–8", volume: "12 working sets",
      blocks: [
        { kind: "warmup", label: "Warm-up", duration: "10 min", note: "Raise core temp, then ramp the bar.", items: [
          { ex: "z2-ride", custom: "Bike — easy", prescription: "5 min @ easy spin" },
          { ex: "walking-lunge", custom: "Bodyweight flow", sets: [set("warmup", "10/leg", "BW", null)], note: "Open the hips." },
          { ex: "back-squat", custom: "Bar ramp", sets: [set("warmup", 8, "Empty bar", null), set("warmup", 5, "60 kg", null), set("warmup", 3, "90 kg", null)], note: "Groove the pattern." },
        ]},
        { kind: "main", label: "Main lift", items: [
          { ex: "back-squat", sets: work(4, 5, "120 kg", "7–8"), tempo: "30X1", rest: "3:00", note: "Brace before each rep. Stop a rep shy of grinding." },
        ]},
        { kind: "accessory", label: "Accessory · Superset A", superset: { format: "Superset · 3 rounds", rest: "90s" }, items: [
          { ex: "romanian-deadlift", sets: work(3, 8, "90 kg", "7"), tempo: "31X0", note: "Push hips back; feel the hamstrings." },
          { ex: "walking-lunge", sets: work(3, "10/leg", "20 kg", "7"), note: "Vertical front shin." },
        ]},
        { kind: "accessory", label: "Accessory · Superset B", superset: { format: "Superset · 3 rounds", rest: "60s" }, items: [
          { ex: "leg-curl", sets: work(3, 12, "35 kg", "8"), tempo: "2010" },
          { ex: "hanging-knee-raise", sets: work(3, 12, "BW", null) },
        ]},
        { kind: "cooldown", label: "Cool-down", duration: "6 min", items: [
          { ex: "z2-ride", custom: "Easy spin or walk", prescription: "5 min easy" },
          { custom: "Couch stretch", prescription: "2 × 45s / side" },
        ]},
      ],
    },
    "hyp-upper-a": {
      name: "Upper A — Bench focus", discipline: "strength", focus: "Bench", durationMin: 58, intensity: "RPE 7", volume: "13 working sets",
      blocks: [
        { kind: "warmup", label: "Warm-up", duration: "8 min", items: [
          { custom: "Band pull-apart", sets: [set("warmup", 20, "Band", null)] },
          { ex: "bench-press", custom: "Bar ramp", sets: [set("warmup", 10, "Empty bar", null), set("warmup", 5, "60 kg", null)] },
        ]},
        { kind: "main", label: "Main lift", items: [
          { ex: "bench-press", sets: work(4, 6, "80 kg", "7"), tempo: "21X1", rest: "2:30", note: "Set the back, touch low on the sternum." },
        ]},
        { kind: "accessory", label: "Accessory · Superset A", superset: { format: "Superset · 3 rounds", rest: "90s" }, items: [
          { ex: "overhead-press", sets: work(3, 8, "40 kg", "7"), note: "Ribs down, squeeze glutes." },
          { ex: "pull-up", sets: work(3, "AMRAP", "BW", null), note: "Strict — leave 1 in the tank." },
        ]},
        { kind: "cooldown", label: "Cool-down", duration: "5 min", items: [
          { custom: "Doorway pec stretch", prescription: "2 × 40s / side" },
        ]},
      ],
    },
    "run-threshold": {
      name: "Threshold intervals", discipline: "running", focus: "Threshold", durationMin: 55, intensity: "Z4 · 4:12/km", volume: "20 min @ threshold",
      blocks: [
        { kind: "warmup", label: "Warm-up", duration: "15 min", items: [
          { ex: "easy-run", custom: "Easy jog", prescription: "12 min @ Z2 (5:30/km)" },
          { custom: "Run drills + 4 × strides", prescription: "3 min" },
        ]},
        { kind: "main", label: "Main set", interval: { format: "4 × 5 min", recovery: "90s jog" }, items: [
          { ex: "tempo-run", prescription: "5 min", target: "Threshold · 4:12/km", reps: 4, recovery: "90s easy jog", note: "Even splits. Controlled, repeatable effort." },
        ]},
        { kind: "cooldown", label: "Cool-down", duration: "10 min", items: [
          { ex: "easy-run", custom: "Easy jog", prescription: "10 min @ Z2" },
        ]},
      ],
    },
    "cyc-sweetspot": {
      name: "Sweet-spot 3×12", discipline: "cycling", focus: "Threshold", durationMin: 70, intensity: "88–93% FTP", volume: "36 min in zone",
      blocks: [
        { kind: "warmup", label: "Warm-up", duration: "15 min", items: [
          { ex: "z2-ride", custom: "Progressive spin", prescription: "12 min ramp Z1→Z2" },
          { custom: "3 × 30s openers", prescription: "high cadence" },
        ]},
        { kind: "main", label: "Main set", interval: { format: "3 × 12 min", recovery: "5 min easy" }, items: [
          { ex: "sweet-spot", prescription: "12 min", target: "88–93% FTP (218–230 W)", reps: 3, recovery: "5 min @ Z1", note: "Hold steady power, cadence 85–90." },
        ]},
        { kind: "cooldown", label: "Cool-down", duration: "8 min", items: [
          { ex: "z2-ride", custom: "Easy spin", prescription: "8 min @ Z1" },
        ]},
      ],
    },
    "hyrox-sim": {
      name: "HYROX station sim", discipline: "hyrox", focus: "Compromised running", durationMin: 65, intensity: "Race pace", volume: "4 rounds",
      blocks: [
        { kind: "warmup", label: "Warm-up", duration: "10 min", items: [
          { ex: "easy-run", custom: "Easy jog", prescription: "8 min @ Z2" },
          { custom: "Dynamic mobility", prescription: "2 min" },
        ]},
        { kind: "conditioning", label: "Main · For time", interval: { format: "4 rounds", recovery: "self-paced" }, items: [
          { ex: "tempo-run", custom: "Run", prescription: "1 km", target: "Race pace", reps: 4 },
          { ex: "ski-erg", prescription: "500 m", reps: 4 },
          { ex: "sled-push", prescription: "25 m", target: "Heavy", reps: 4 },
          { ex: "wall-ball", prescription: "20 reps", target: "9 kg / 10'", reps: 4 },
        ]},
        { kind: "cooldown", label: "Cool-down", duration: "6 min", items: [
          { custom: "Walk + breathe down", prescription: "6 min easy" },
        ]},
      ],
    },
  };

  // map program → ordered weekly session ids (the current week's split)
  const programSessions = {
    "hypertrophy-block": ["hyp-lower-a", "hyp-upper-a", "hyp-lower-a", "hyp-upper-a"],
    "marathon-base": ["run-threshold", "run-threshold"],
    "off-season-base": ["cyc-sweetspot", "cyc-sweetspot"],
    "hyrox-race-prep": ["hyrox-sim"],
    "intro-barbell": ["hyp-lower-a"],
    "engine-block": ["hyrox-sim"],
    "power-peak": ["hyp-lower-a"],
  };

  // weekly day grid per discipline (which days train, label)
  const weekPlan = {
    "hypertrophy-block": [
      { day: "Mon", session: "hyp-lower-a" }, { day: "Tue", session: "hyp-upper-a" }, { day: "Wed", rest: true },
      { day: "Thu", session: "hyp-lower-a", variant: "Lower B — Hinge focus" }, { day: "Fri", session: "hyp-upper-a", variant: "Upper B — Press & pull" }, { day: "Sat", session: "hyrox-sim", variant: "Conditioning" }, { day: "Sun", rest: true },
    ],
    "marathon-base": [
      { day: "Mon", rest: true }, { day: "Tue", session: "run-threshold" }, { day: "Wed", session: "run-threshold", variant: "Easy + strides" },
      { day: "Thu", session: "run-threshold", variant: "Tempo" }, { day: "Fri", rest: true }, { day: "Sat", session: "run-threshold", variant: "Long run" }, { day: "Sun", session: "run-threshold", variant: "Recovery jog" },
    ],
    "off-season-base": [
      { day: "Mon", rest: true }, { day: "Tue", session: "cyc-sweetspot" }, { day: "Wed", session: "cyc-sweetspot", variant: "Z2 endurance" },
      { day: "Thu", session: "cyc-sweetspot", variant: "Tempo" }, { day: "Fri", rest: true }, { day: "Sat", session: "cyc-sweetspot", variant: "Long ride" }, { day: "Sun", rest: true },
    ],
    "hyrox-race-prep": [
      { day: "Mon", session: "hyp-lower-a", variant: "Strength" }, { day: "Tue", session: "hyrox-sim" }, { day: "Wed", rest: true },
      { day: "Thu", session: "hyrox-sim", variant: "Stations" }, { day: "Fri", session: "hyp-upper-a", variant: "Strength" }, { day: "Sat", session: "hyrox-sim", variant: "Race sim" }, { day: "Sun", rest: true },
    ],
    "intro-barbell": [
      { day: "Mon", session: "hyp-lower-a", variant: "Full body A" }, { day: "Tue", rest: true }, { day: "Wed", session: "hyp-upper-a", variant: "Full body B" },
      { day: "Thu", rest: true }, { day: "Fri", session: "hyp-lower-a", variant: "Full body C" }, { day: "Sat", rest: true }, { day: "Sun", rest: true },
    ],
    "engine-block": [
      { day: "Mon", session: "hyrox-sim" }, { day: "Tue", session: "cyc-sweetspot", variant: "Bike intervals" }, { day: "Wed", rest: true },
      { day: "Thu", session: "hyrox-sim", variant: "Mixed modal" }, { day: "Fri", rest: true }, { day: "Sat", session: "run-threshold", variant: "Tempo" }, { day: "Sun", rest: true },
    ],
    "power-peak": [
      { day: "Mon", session: "hyp-lower-a", variant: "Speed squat" }, { day: "Tue", rest: true }, { day: "Wed", session: "hyp-upper-a", variant: "Speed bench" },
      { day: "Thu", rest: true }, { day: "Fri", session: "hyp-lower-a", variant: "Power clean" }, { day: "Sat", rest: true }, { day: "Sun", rest: true },
    ],
  };

  return { EX, sessions: S, programSessions, weekPlan,
    blockMeta: {
      warmup: { label: "Warm-up", tone: "info", icon: "Activity" },
      main: { label: "Main", tone: "accent", icon: "Dumbbell" },
      accessory: { label: "Accessory", tone: "neutral", icon: "Layers" },
      conditioning: { label: "Conditioning", tone: "warn", icon: "Flame" },
      cooldown: { label: "Cool-down", tone: "good", icon: "Heart" },
    },
  };
})();
