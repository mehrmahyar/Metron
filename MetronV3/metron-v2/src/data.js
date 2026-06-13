/* Metron V2 — demo data (window global). Grounded in lib/demo-data.ts,
   extended across the seven-discipline system to show the multi-discipline value. */
window.METRON = (function () {
  const disciplines = {
    strength:   { id: "strength",   name: "Strength",   hue: "var(--d-strength)",   short: "STR", pillars: ["Performance","1RMs","Load","Adaptation","Precision","Body"] },
    running:    { id: "running",    name: "Running",    hue: "var(--d-running)",    short: "RUN", pillars: ["Performance","Pace","Load","Recovery","Adherence","Body"] },
    cycling:    { id: "cycling",    name: "Cycling",    hue: "var(--d-cycling)",    short: "CYC", pillars: ["Performance","FTP","Load","Recovery","Adherence","Body"] },
    hyrox:      { id: "hyrox",      name: "HYROX",      hue: "var(--d-hyrox)",      short: "HYR", pillars: ["Performance","Splits","Load","Recovery","Adherence","Body"] },
    functional: { id: "functional", name: "Functional", hue: "var(--d-functional)", short: "FNC", pillars: ["Performance","WODs","Load","Recovery","Adherence","Body"] },
    team:       { id: "team",       name: "Team",       hue: "var(--d-team)",       short: "TEAM",pillars: ["Performance","Availability","Load","Recovery","Adherence","Body"] },
    general:    { id: "general",    name: "General",    hue: "var(--d-general)",    short: "GEN", pillars: ["Consistency","Strength","Cardio","Sleep","Mood","Body"] },
  };

  // pillar key order used by tiles
  const PK = ["perf","onerm","load","adapt","precision","body"];

  const clients = [
    {
      id: "sarah-jones", name: "Sarah Jones", discipline: "strength",
      program: "Hypertrophy block", week: 4, weeks: 8, flag: "risk", checkin: "Sun",
      goal: "Get stronger on the big three", age: 34, since: "Nov 2024",
      squat: 183, bench: 122.5, dead: 210, acwr: 1.52, pei: 3.4,
      bw: 70.0, bwStart: 72.4, bwGoal: 68.5, completion: 74,
      acwrTrend: [0.95,1.02,1.08,1.12,1.18,1.34,1.52],
      bwSeries: [72.4,72.0,71.6,71.4,71.0,70.7,70.3,70.0],
      squatSeries: [165,167,168,170,172,174,176,178,180,181,182,183],
      benchSeries: [117,118,119,120,121,121,122,122.5],
      deadSeries: [200,202,204,206,208,209,210,210],
      planned: [12,14,16,18,20,18,22,20], actual: [12,14,15,18,21,19,24,23],
      pillars: { perf:{v:"+6%",t:"good",s:"e1RM · 8w"}, onerm:{v:"183",u:"kg",t:"good",s:"Squat est."}, load:{v:"1.52",t:"risk",s:"ACWR"}, adapt:{v:"3.4",t:"warn",s:"PEI −5%"}, precision:{v:"74%",t:"good",s:"On plan"}, body:{v:"−1.8",u:"kg",t:"good",s:"7d avg"} },
      radar: { now:[0.78,0.85,0.42,0.55,0.74,0.7], prior:[0.7,0.78,0.62,0.7,0.7,0.62] },
      reflection: "Hit a heavy 3 on squat, felt good but woke up tight. Some twinge in the left knee on the last set.",
      pain: "Left knee, twinge on the last squat set. 3/10.",
      wellbeing: { sleep: 4, energy: 3, stress: 3, soreness: 2, mood: 4 }
    },
    {
      id: "marcus-lee", name: "Marcus Lee", discipline: "running",
      program: "Marathon base", week: 6, weeks: 16, flag: "warn", checkin: "Sun",
      goal: "Sub-3:00 marathon", age: 41, since: "Sep 2024",
      squat: 205, bench: 145, dead: 235, acwr: 1.38, pei: 2.8,
      bw: 84.2, bwStart: 85.6, bwGoal: 84, completion: 88,
      acwrTrend: [1.18,1.22,1.25,1.28,1.32,1.36,1.38],
      bwSeries: [85.6,85.4,85.0,84.8,84.6,84.5,84.3,84.2],
      squatSeries: [185,188,191,194,197,200,202,203,204,204,205,205],
      benchSeries: [140,141,142,143,144,144,145,145], deadSeries: [225,228,230,232,233,234,235,235],
      planned: [42,46,50,54,58,52,62,58], actual: [42,45,48,54,60,55,64,61],
      pillars: { perf:{v:"+3%",t:"good",s:"VDOT · 8w"}, onerm:{v:"4:12",t:"good",s:"Threshold /km"}, load:{v:"1.38",t:"warn",s:"ACWR"}, adapt:{v:"2.8",t:"warn",s:"PEI −8%"}, precision:{v:"88%",t:"good",s:"On plan"}, body:{v:"−1.4",u:"kg",t:"good",s:"7d avg"} },
      radar: { now:[0.74,0.8,0.5,0.5,0.86,0.72], prior:[0.68,0.74,0.64,0.66,0.82,0.66] },
      reflection: "Energy is dipping mid-week. Same volume but harder.",
      wellbeing: { sleep: 3, energy: 2, stress: 3, soreness: 3, mood: 3 }
    },
    {
      id: "priya-shah", name: "Priya Shah", discipline: "cycling",
      program: "Off-season base", week: 2, weeks: 12, flag: "warn", checkin: "Sun",
      goal: "Build aerobic base", age: 29, since: "Jan 2025",
      squat: 102, bench: 65, dead: 125, acwr: 1.31, pei: 3.8,
      bw: 62.4, bwStart: 62.0, bwGoal: 64.0, completion: 80,
      acwrTrend: [1.05,1.08,1.12,1.18,1.24,1.28,1.31],
      bwSeries: [62.0,62.1,62.2,62.3,62.3,62.4,62.4,62.4],
      squatSeries: [90,92,94,96,97,99,100,101,101,102,102,102],
      benchSeries: [60,61,62,63,64,64,65,65], deadSeries: [118,120,121,122,123,124,125,125],
      planned: [180,200,220,240,260,240,280,265], actual: [180,195,215,240,265,245,285,270],
      pillars: { perf:{v:"+4%",t:"good",s:"FTP · 8w"}, onerm:{v:"248",u:"w",t:"good",s:"FTP"}, load:{v:"1.31",t:"warn",s:"ACWR (TSS)"}, adapt:{v:"3.8",t:"good",s:"PEI stable"}, precision:{v:"80%",t:"good",s:"On plan"}, body:{v:"+0.4",u:"kg",t:"good",s:"7d avg"} },
      radar: { now:[0.72,0.7,0.52,0.74,0.8,0.7], prior:[0.66,0.62,0.62,0.7,0.72,0.68] },
      reflection: "Pain note: left knee, 3/10. First mention this block.",
      pain: "Left knee, 3/10",
      wellbeing: { sleep: 4, energy: 4, stress: 2, soreness: 3, mood: 4 }
    },
    {
      id: "dean-okafor", name: "Dean Okafor", discipline: "general",
      program: "GPP", week: 1, weeks: 6, flag: "info", checkin: "Sun",
      goal: "Get moving again", age: 53, since: "May 2025",
      squat: 120, bench: 80, dead: 140, acwr: 1.05, pei: 4.2,
      bw: 78.0, bwStart: 78.0, bwGoal: 76.0, completion: 100,
      acwrTrend: [0.95,0.97,1.0,1.02,1.04,1.05,1.05],
      bwSeries: [78.0,78.0,78.1,78.0,78.0,77.9,78.0,78.0],
      squatSeries: [110,112,114,115,116,118,119,120,120,120,120,120],
      benchSeries: [74,75,76,77,78,79,80,80], deadSeries: [130,132,134,136,138,139,140,140],
      planned: [3,3,3,3,3,3], actual: [3,3,3,3,3,3],
      pillars: { perf:{v:"—",t:"muted",s:"Just started"}, onerm:{v:"3",u:"/wk",t:"good",s:"Consistency"}, load:{v:"1.05",t:"good",s:"Load"}, adapt:{v:"4.2",t:"good",s:"Fresh"}, precision:{v:"100%",t:"good",s:"On plan"}, body:{v:"0",u:"kg",t:"muted",s:"7d avg"} },
      radar: { now:[0.4,0.55,0.6,0.7,0.8,0.5], prior:[0.3,0.4,0.5,0.6,0.7,0.5] },
      reflection: "First check-in: wellbeing 4.2 · sleep 7h · 3 sessions logged.",
      wellbeing: { sleep: 4, energy: 4, stress: 3, soreness: 2, mood: 5 }
    },
    {
      id: "tom-reilly", name: "Tom Reilly", discipline: "hyrox",
      program: "Race prep", week: 4, weeks: 8, flag: "risk", checkin: "Sat",
      goal: "Sub-75 HYROX", age: 31, since: "Oct 2024",
      squat: 192, bench: 132, dead: 220, acwr: 1.48, pei: 3.0,
      bw: 82.0, bwStart: 80.0, bwGoal: 84.0, completion: 92,
      acwrTrend: [1.15,1.2,1.25,1.32,1.4,1.45,1.48],
      bwSeries: [80,80.2,80.5,80.9,81.2,81.6,81.8,82.0],
      squatSeries: [175,178,181,184,186,188,189,190,191,191,192,192],
      benchSeries: [126,127,128,129,130,131,132,132], deadSeries: [210,213,215,217,218,219,220,220],
      planned: [8,9,10,11,12,11,13,12], actual: [8,9,10,12,13,12,14,14],
      pillars: { perf:{v:"+5%",t:"good",s:"8w"}, onerm:{v:"4:48",t:"good",s:"Avg split"}, load:{v:"1.48",t:"risk",s:"ACWR"}, adapt:{v:"3.0",t:"warn",s:"PEI flat"}, precision:{v:"92%",t:"good",s:"On plan"}, body:{v:"+2",u:"kg",t:"good",s:"7d avg"} },
      radar: { now:[0.82,0.78,0.45,0.5,0.9,0.74], prior:[0.74,0.7,0.6,0.64,0.84,0.66] },
      reflection: "Pushing hard. Squat feels heavy.",
      wellbeing: { sleep: 3, energy: 3, stress: 3, soreness: 4, mood: 4 }
    },
    {
      id: "naomi-park", name: "Naomi Park", discipline: "strength",
      program: "Strength block", week: 3, weeks: 6, flag: "warn", checkin: "Sun",
      goal: "Squat to 150kg", age: 27, since: "Feb 2025",
      squat: 138, bench: 84, dead: 160, acwr: 1.34, pei: 3.5,
      bw: 65.4, bwStart: 65.0, bwGoal: 65.0, completion: 90,
      acwrTrend: [1.1,1.14,1.2,1.24,1.28,1.31,1.34],
      bwSeries: [65.0,65.1,65.2,65.3,65.3,65.4,65.4,65.4],
      squatSeries: [125,127,129,131,133,134,135,136,137,138,138,138],
      benchSeries: [80,81,82,82,83,83,84,84], deadSeries: [152,154,156,157,158,159,160,160],
      planned: [14,15,16,17,18,17,19,18], actual: [14,15,16,18,19,18,20,19],
      pillars: { perf:{v:"+2%",t:"good",s:"8w"}, onerm:{v:"138",u:"kg",t:"good",s:"Squat est."}, load:{v:"1.34",t:"warn",s:"ACWR"}, adapt:{v:"3.5",t:"good",s:"PEI stable"}, precision:{v:"90%",t:"good",s:"On plan"}, body:{v:"+0.4",u:"kg",t:"good",s:"7d avg"} },
      radar: { now:[0.7,0.78,0.5,0.66,0.84,0.7], prior:[0.64,0.72,0.6,0.66,0.8,0.68] },
      reflection: "Strain trending up. Trying to manage week-to-week.",
      wellbeing: { sleep: 3, energy: 3, stress: 3, soreness: 3, mood: 4 }
    },
    {
      id: "jordan-reyes", name: "Jordan Reyes", discipline: "team",
      program: "In-season", week: 5, weeks: 6, flag: "warn", checkin: "Fri",
      goal: "Stay available", age: 23, since: "Dec 2024",
      squat: 110, bench: 72, dead: 145, acwr: 1.22, pei: 3.6,
      bw: 70.0, bwStart: 70.0, bwGoal: 70.0, completion: 84,
      acwrTrend: [1.0,1.05,1.1,1.14,1.18,1.2,1.22],
      bwSeries: [70,70,70,70.1,70,70,70,70],
      squatSeries: [100,102,103,104,106,107,108,109,110,110,110,110],
      benchSeries: [66,67,68,69,70,71,72,72], deadSeries: [138,140,141,142,143,144,145,145],
      planned: [4,4,4,4,4,4], actual: [4,3,4,4,3,4],
      pillars: { perf:{v:"+1%",t:"muted",s:"Flat"}, onerm:{v:"94%",t:"good",s:"Availability"}, load:{v:"1.22",t:"warn",s:"ACWR"}, adapt:{v:"3.6",t:"good",s:"PEI stable"}, precision:{v:"84%",t:"good",s:"On plan"}, body:{v:"0",u:"kg",t:"muted",s:"7d avg"} },
      radar: { now:[0.6,0.66,0.55,0.66,0.74,0.66], prior:[0.6,0.64,0.58,0.66,0.78,0.66] },
      reflection: "Schedule was rough. Trying to get back on track.",
      wellbeing: { sleep: 3, energy: 3, stress: 4, soreness: 2, mood: 3 }
    },
    {
      id: "mia-carter", name: "Mia Carter", discipline: "functional",
      program: "Engine block", week: 7, weeks: 8, flag: "good", checkin: "Sun",
      goal: "Body recomp", age: 30, since: "Aug 2024",
      squat: 132, bench: 78, dead: 158, acwr: 0.98, pei: 4.0,
      bw: 64.0, bwStart: 65.0, bwGoal: 64.0, completion: 96,
      acwrTrend: [0.92,0.94,0.96,0.97,0.98,0.98,0.98],
      bwSeries: [65,64.8,64.6,64.4,64.2,64.1,64.0,64.0],
      squatSeries: [120,122,124,125,126,128,129,130,131,132,132,132],
      benchSeries: [72,73,74,75,76,77,78,78], deadSeries: [148,150,152,154,156,157,158,158],
      planned: [10,11,12,13,14,13,15,14], actual: [10,11,12,13,14,13,15,15],
      pillars: { perf:{v:"+4%",t:"good",s:"8w"}, onerm:{v:"132",u:"kg",t:"good",s:"Squat est."}, load:{v:"0.98",t:"good",s:"ACWR"}, adapt:{v:"4.0",t:"good",s:"PEI stable"}, precision:{v:"96%",t:"good",s:"On plan"}, body:{v:"−1",u:"kg",t:"good",s:"7d avg"} },
      radar: { now:[0.8,0.78,0.7,0.78,0.92,0.78], prior:[0.74,0.72,0.66,0.72,0.86,0.72] },
      reflection: "Best week so far. Sleeping well, lifts moving.",
      wellbeing: { sleep: 5, energy: 4, stress: 2, soreness: 2, mood: 5 }
    },
  ];

  const priorities = [
    { clientId: "sarah-jones", severity: "risk", flag: "Load risk", headline: "ACWR 1.52 — up 28% week-over-week", detail: "Volume jumped on Tue + Thu. Squat sets hit RPE 9.5×3.", spark: [1.05,1.1,1.2,1.18,1.3,1.35,1.52], since: "2h",
      brief: "Acute load ramped too fast (ACWR 1.52, above the 1.3 safe band). Recommend a deload microcycle this week — cut squat volume ~20%, hold intensity.", action: "Apply deload week" },
    { clientId: "tom-reilly", severity: "risk", flag: "Load risk", headline: "ACWR 1.48 with rising strain", detail: "4-week climb. Bodyweight +2kg but soreness 4/5.", spark: [1.15,1.2,1.25,1.32,1.4,1.45,1.48], since: "4h",
      brief: "Sustained ramp into race prep (ACWR 1.48). Soreness elevated. Recommend one easy day inserted before the next high-intensity HYROX session.", action: "Insert recovery day" },
    { clientId: "marcus-lee", severity: "warn", flag: "Adaptation", headline: "PEI down 8% over 3 weeks", detail: "Fatigue creeping. Same volume, more session RPE.", spark: [3.4,3.3,3.2,3.1,3.0,2.9,2.8], since: "5h",
      brief: "Performance-efficiency index declining while volume is flat — early fatigue signal. Hold mileage this week; reassess after the weekend long run.", action: "Hold volume" },
    { clientId: "priya-shah", severity: "warn", flag: "Check-in", headline: "Pain note: left knee, 3/10", detail: "First mention this block. Lower-body Wed is loaded.", since: "yesterday",
      brief: "First pain flag this block. Wednesday's session is lower-body heavy. Suggest swapping to a low-impact spin and a mobility add-on.", action: "Swap Wed session" },
    { clientId: "dean-okafor", severity: "info", flag: "Review due", headline: "First check-in submitted", detail: "Wellbeing 4.2 · sleep 7h · 3 sessions logged.", since: "yesterday",
      brief: "Strong first week — full adherence, wellbeing high. No change needed. Send an encouragement note to reinforce the habit.", action: "Send encouragement" },
  ];

  const programs = [
    { id: "hypertrophy-block", name: "Hypertrophy block", discipline: "strength", goal: "Hypertrophy", level: "Intermediate", weeks: 8, perWeek: 4, assigned: 4, sessions: 24, last: "Edited 2h ago", template: false,
      summary: "Progressive volume build across the big lifts to drive muscle growth.", focus: ["Back squat", "Bench press", "RDL"] },
    { id: "marathon-base", name: "Marathon base", discipline: "running", goal: "Endurance", level: "Intermediate", weeks: 16, perWeek: 5, assigned: 2, sessions: 80, last: "Edited yesterday", template: false,
      summary: "Aerobic foundation block building weekly mileage toward goal race pace.", focus: ["Easy miles", "Threshold", "Long run"] },
    { id: "off-season-base", name: "Off-season base", discipline: "cycling", goal: "Endurance", level: "Beginner", weeks: 12, perWeek: 4, assigned: 2, sessions: 48, last: "Edited 3d ago", template: false,
      summary: "Low-intensity winter base to grow aerobic capacity and lift FTP.", focus: ["Z2 rides", "Tempo", "Sweet spot"] },
    { id: "hyrox-race-prep", name: "HYROX race prep", discipline: "hyrox", goal: "Conditioning", level: "Advanced", weeks: 8, perWeek: 4, assigned: 1, sessions: 32, last: "Edited 5d ago", template: false,
      summary: "Station-specific simulations and compromised-running intervals.", focus: ["Sled push", "SkiErg", "Run intervals"] },
    { id: "intro-barbell", name: "Intro to barbell", discipline: "general", goal: "Strength", level: "Beginner", weeks: 6, perWeek: 3, assigned: 1, sessions: 18, last: "Template", template: true,
      summary: "Teaches the squat, hinge and press patterns from the ground up.", focus: ["Goblet squat", "Hinge", "Press"] },
    { id: "engine-block", name: "Engine block", discipline: "functional", goal: "Conditioning", level: "Intermediate", weeks: 8, perWeek: 4, assigned: 1, sessions: 32, last: "Template", template: true,
      summary: "Mixed-modal conditioning to build a bigger, more durable engine.", focus: ["Intervals", "Carries", "WODs"] },
    { id: "power-peak", name: "Power & peaking", discipline: "strength", goal: "Power", level: "Advanced", weeks: 6, perWeek: 4, assigned: 0, sessions: 24, last: "Template", template: true,
      summary: "Speed-strength and taper block to express peak force on the platform.", focus: ["Cleans", "Speed squats", "Jumps"] },
  ];

  const exercises = [
    { name: "Back squat", pattern: "Squat", tags: ["strength","hyrox"], fav: true },
    { name: "Bench press", pattern: "Push", tags: ["strength"], fav: true },
    { name: "Deadlift", pattern: "Hinge", tags: ["strength"], fav: true },
    { name: "Front squat", pattern: "Squat", tags: ["strength","functional"], fav: false },
    { name: "Pull-up", pattern: "Pull", tags: ["functional","general"], fav: true },
    { name: "Romanian deadlift", pattern: "Hinge", tags: ["strength"], fav: false },
    { name: "Overhead press", pattern: "Push", tags: ["strength","functional"], fav: false },
    { name: "Wall ball", pattern: "Squat", tags: ["hyrox","functional"], fav: false },
    { name: "SkiErg", pattern: "Pull", tags: ["hyrox"], fav: false },
    { name: "Tempo run", pattern: "Carry", tags: ["running"], fav: true },
    { name: "Sled push", pattern: "Carry", tags: ["hyrox","functional"], fav: false },
    { name: "Threshold intervals", pattern: "Carry", tags: ["running","cycling"], fav: false },
  ];

  // calendar events: day 0..6 (Mon..Sun), start hour, duration hours
  const events = [
    { day: 0, start: 7, dur: 1, title: "Sarah Jones", sub: "Squat focus", client: "sarah-jones" },
    { day: 0, start: 9, dur: 1, title: "Naomi Park", sub: "Strength", client: "naomi-park" },
    { day: 0, start: 17, dur: 1, title: "Tom Reilly", sub: "HYROX sim", client: "tom-reilly" },
    { day: 1, start: 8, dur: 1, title: "Marcus Lee", sub: "Threshold", client: "marcus-lee" },
    { day: 1, start: 12, dur: 1, title: "Open block", sub: "Programming" },
    { day: 2, start: 7, dur: 1, title: "Priya Shah", sub: "Z2 ride", client: "priya-shah" },
    { day: 2, start: 16, dur: 1, title: "Mia Carter", sub: "Engine", client: "mia-carter" },
    { day: 3, start: 9, dur: 1, title: "Sarah Jones", sub: "Deload review", client: "sarah-jones" },
    { day: 3, start: 18, dur: 1, title: "Dean Okafor", sub: "GPP intro", client: "dean-okafor" },
    { day: 4, start: 8, dur: 1, title: "Jordan Reyes", sub: "In-season", client: "jordan-reyes" },
    { day: 4, start: 11, dur: 2, title: "Consult call", sub: "New lead" },
    { day: 5, start: 9, dur: 1, title: "Marcus Lee", sub: "Long run", client: "marcus-lee" },
  ];

  const services = [
    { name: "1:1 Coaching call", dur: "45 min", price: "$80", color: "var(--d-strength)", bookings: 3 },
    { name: "Form review", dur: "30 min", price: "$45", color: "var(--d-running)", bookings: 2 },
    { name: "Program consult", dur: "60 min", price: "$120", color: "var(--d-functional)", bookings: 1 },
    { name: "Discovery call", dur: "20 min", price: "Free", color: "var(--d-general)", bookings: 4 },
  ];

  const threads = [
    { id: "t-sarah", client: "sarah-jones", unread: 2, last: "Knee felt better today, thanks!", time: "2h",
      messages: [
        { me: false, text: "Morning! How did the squats feel after the deload note?", time: "8:02am" },
        { me: true, text: "Cut your Tuesday volume ~20% — let's protect that knee this week.", time: "8:40am" },
        { me: false, text: "Knee felt better today, thanks!", time: "9:15am" },
      ] },
    { id: "t-marcus", client: "marcus-lee", unread: 0, last: "Long run done — 32k at 4:35.", time: "1d",
      messages: [
        { me: false, text: "Long run done — 32k at 4:35.", time: "Yesterday" },
        { me: true, text: "Strong. Energy on the back half?", time: "Yesterday" },
      ] },
    { id: "t-priya", client: "priya-shah", unread: 1, last: "Knee twinge on the last set.", time: "1d",
      messages: [
        { me: false, text: "Knee twinge on the last set.", time: "Yesterday" },
      ] },
    { id: "t-mia", client: "mia-carter", unread: 0, last: "Best week so far 💪", time: "2d",
      messages: [
        { me: false, text: "Best week so far!", time: "2d ago" },
        { me: true, text: "Love it. We'll bump volume slightly next block.", time: "2d ago" },
      ] },
  ];

  // client portal (logged-in as Sarah)
  const me = clients[0];
  const todaySession = {
    name: "Lower A — Squat focus",
    program: "Hypertrophy block · W4 D2",
    exercises: [
      { name: "Back squat", scheme: "4 × 5", weight: "120 kg", last: "Last: 118kg × 5", done: 2, sets: 4 },
      { name: "Romanian deadlift", scheme: "3 × 8", weight: "90 kg", last: "Last: 87.5kg × 8", done: 0, sets: 3 },
      { name: "Walking lunge", scheme: "3 × 10", weight: "20 kg", last: "Last: 18kg × 10", done: 0, sets: 3 },
      { name: "Leg curl", scheme: "3 × 12", weight: "35 kg", last: "Last: 32.5kg × 12", done: 0, sets: 3 },
    ],
  };

  // ── Metron Score: 0–100 composite readiness from the six pillars ──
  const SCORE_BY_ID = {
    "sarah-jones": 58, "marcus-lee": 71, "priya-shah": 74, "dean-okafor": 86,
    "tom-reilly": 54, "naomi-park": 76, "jordan-reyes": 69, "mia-carter": 92,
  };
  const jitter = (base, n) => Array.from({ length: n }, (_, i) => Math.max(35, Math.min(99, Math.round(base - (n - 1 - i) * 1.4 + Math.sin(i * 1.7) * 5))));
  clients.forEach((c) => {
    c.score = SCORE_BY_ID[c.id] ?? 70;
    c.scoreTrend = jitter(c.score, 14);
    c.readiness = Math.max(40, Math.min(99, c.score + (c.wellbeing.sleep + c.wellbeing.energy - 6) * 4));
    c.strain = Math.round(Math.min(21, c.acwr * 11 + 2)); // 0–21 strain scale
    c.recovery = Math.max(20, Math.min(99, Math.round(100 - (c.acwr - 0.9) * 70 + (c.wellbeing.sleep - 3) * 6)));
  });

  return { disciplines, clients, priorities, programs, exercises, events, services, threads, me, todaySession, PK,
    byId: (id) => clients.find((c) => c.id === id),
    rosterScore: Math.round(clients.reduce((a, c) => a + c.score, 0) / clients.length),
  };
})();
