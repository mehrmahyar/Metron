// Template-based coach/athlete insight copy. No LLM — picks phrasing from a
// small set keyed by pillar + tone + audience. Numbers come from the derived
// metric values the caller passes in.

import type { InsightCopy, PillarContext, Tone } from "./types";

export type Audience = "coach" | "athlete";

type Metrics = Record<string, number | string | undefined>;

function fmt(v: number | string | undefined, suffix = ""): string {
  if (v == null || v === "") return "—";
  if (typeof v === "number") {
    if (!Number.isFinite(v)) return "—";
    const rounded = Math.abs(v) >= 100 ? Math.round(v) : Math.round(v * 10) / 10;
    return `${rounded}${suffix}`;
  }
  return `${v}${suffix}`;
}

function pickTone(tone: Tone): "good" | "warn" | "risk" | "muted" {
  if (tone === "info") return "good";
  return tone;
}

// Per-pillar phrasing tables. Falls back to a generic template if a key isn't
// listed.
type Phrasebook = Record<
  string,
  Partial<Record<"good" | "warn" | "risk" | "muted", { coach: InsightCopy; athlete: InsightCopy }>>
>;

function loadBook(m: Metrics, name: string): Phrasebook {
  const acwr = fmt(m.acwr);
  const sets = fmt(m.weeklySets);
  return {
    load: {
      good: {
        coach: {
          headline: `${name}'s load sits in the sweet spot`,
          why: [
            `ACWR is ${acwr} — comfortably inside the 0.8–1.3 safe band`,
            `Acute and chronic volumes are tracking together`,
            `No major RPE spikes in the last week`
          ],
          whatToDo: [
            `Hold the current weekly structure`,
            `Cleared to push a top-set on the next heavy day`,
            `Plan the next progression block in 1–2 weeks`
          ]
        },
        athlete: {
          headline: `Your training load is dialled in`,
          why: [
            `You've kept volume steady week to week`,
            `Sessions aren't spiking on top of each other`
          ],
          whatToDo: [
            `Keep doing what you're doing`,
            `If you feel great, you can push the next heavy session`,
            `Log sleep so we catch any fatigue early`
          ]
        }
      },
      warn: {
        coach: {
          headline: `Load is creeping above target`,
          why: [
            `ACWR is ${acwr} — outside the green band`,
            `Recent sessions added ${sets} working sets vs prior weeks`,
            `Watch for trailing RPE drift on heavier days`
          ],
          whatToDo: [
            `Cap top-set load at the previous week's number`,
            `Drop one accessory slot to flatten weekly volume`,
            `Re-check after the next check-in before adding back`
          ]
        },
        athlete: {
          headline: `Your training load is trending up`,
          why: [
            `Recent sessions have been heavier or more frequent`,
            `Your body is taking on more than the prior weeks`
          ],
          whatToDo: [
            `Prioritise sleep and meals this week`,
            `Don't pile on extras outside the plan`,
            `Flag anything that feels off in your check-in`
          ]
        }
      },
      risk: {
        coach: {
          headline: `Load risk elevated`,
          why: [
            `ACWR is ${acwr} — clearly above 1.5`,
            `Acute spike is outrunning the chronic base`,
            `Injury risk climbs sharply past this line`
          ],
          whatToDo: [
            `Cut top-set load by ~10% on the next session`,
            `Move the heaviest day later in the week`,
            `Plan a deload if the next check-in stays low`
          ]
        },
        athlete: {
          headline: `Your training load jumped — pull back this week`,
          why: [
            `You've ramped up faster than your body is recovering`,
            `This is when small niggles often show up`
          ],
          whatToDo: [
            `Sleep is non-negotiable this week`,
            `Skip any extra sessions outside the plan`,
            `Message your coach if you feel run-down`
          ]
        }
      },
      muted: {
        coach: {
          headline: `Not enough load history yet`,
          why: [`Need at least 3–4 logged sessions to establish a baseline`],
          whatToDo: [`Log this week's sessions to unlock the ACWR read`]
        },
        athlete: {
          headline: `We need a few more sessions to track your load`,
          why: [`The chart fills in once you log a few workouts`],
          whatToDo: [`Log every session this week — even short ones`]
        }
      }
    },
    perf: {
      good: {
        coach: {
          headline: `Performance is trending up`,
          why: [
            `Strength/output rising week over week`,
            `Headline lift gaining roughly ${fmt(m.trendPctPerWeek, "%")} per week`,
            `Volume to date supports continued progression`
          ],
          whatToDo: [
            `Schedule a top-set attempt in the next 7–10 days`,
            `Keep the current intensity prescription`,
            `Bank the win in the program notes`
          ]
        },
        athlete: {
          headline: `You're getting stronger`,
          why: [
            `Recent lifts are heavier or faster than a few weeks ago`,
            `Your body is adapting to the work`
          ],
          whatToDo: [
            `Keep showing up — the trend is on your side`,
            `Don't skip warm-ups on heavy days`,
            `Log every set so we can keep tracking`
          ]
        }
      },
      warn: {
        coach: {
          headline: `Performance stalled`,
          why: [
            `Headline metric flat or trending mildly down`,
            `Could be technique drift, fatigue, or insufficient stimulus`,
            `Check recent RPE notes for clues`
          ],
          whatToDo: [
            `Add a single heavy single on the next session`,
            `Audit warm-up + recovery the day prior`,
            `Consider a deload if fatigue is the driver`
          ]
        },
        athlete: {
          headline: `Your numbers are flat this block`,
          why: [
            `Recent sessions haven't moved the needle`,
            `This is normal mid-cycle — don't read too much into it`
          ],
          whatToDo: [
            `Trust the plan — gains come in waves`,
            `Be honest in your check-ins so your coach can adjust`,
            `Sleep and food drive the next jump`
          ]
        }
      },
      risk: {
        coach: {
          headline: `Performance dropping`,
          why: [
            `Trend down beyond noise`,
            `Likely accumulated fatigue or detraining`,
            `Confirm against the wellbeing pillar`
          ],
          whatToDo: [
            `Schedule a deload week`,
            `Pull RPE caps down on the next 2 sessions`,
            `Confirm sleep and check-in trends before progressing`
          ]
        },
        athlete: {
          headline: `Your numbers are slipping — let's reset`,
          why: [
            `Recent sessions are lower than your baseline`,
            `Often it's recovery, not effort, that needs fixing`
          ],
          whatToDo: [
            `Sleep 8+ hours this week`,
            `Eat enough — under-fueling kills strength fast`,
            `Tell your coach if life is busier than usual`
          ]
        }
      },
      muted: {
        coach: {
          headline: `Not enough sessions to score performance`,
          why: [`Need ~4 sessions across 4+ weeks for a confident read`],
          whatToDo: [`Encourage 2–3 more logged sessions this week`]
        },
        athlete: {
          headline: `Performance score needs more sessions`,
          why: [`The trend needs a few more data points`],
          whatToDo: [`Log every session this week, even short ones`]
        }
      }
    },
    recovery: {
      good: {
        coach: {
          headline: `Recovery is in the green`,
          why: [
            `Wellbeing score ${fmt(m.wellbeing, "/5")} across recent check-ins`,
            `Sleep, energy, and mood trending in the right direction`,
            `No pain flags this period`
          ],
          whatToDo: [
            `Cleared to push intensity on the next heavy day`,
            `Keep the current sleep + nutrition routine`,
            `Use the headroom to attack a benchmark`
          ]
        },
        athlete: {
          headline: `Your recovery looks strong`,
          why: [
            `Sleep and energy are tracking well`,
            `Body is bouncing back between sessions`
          ],
          whatToDo: [
            `Stick with the routine that's working`,
            `Push hard on the heavy day`,
            `Stay consistent on bedtime`
          ]
        }
      },
      warn: {
        coach: {
          headline: `Recovery dipping`,
          why: [
            `Wellbeing score has slid into the mid range`,
            `Likely sleep or stress driving the dip`,
            `Watch for a follow-on drop in performance`
          ],
          whatToDo: [
            `Drop the next session intensity by 10%`,
            `Probe sleep + life stress in the next message`,
            `Re-check after 2 more check-ins`
          ]
        },
        athlete: {
          headline: `Your recovery is sliding`,
          why: [
            `Sleep, energy, or mood is trending down`,
            `Body needs more downtime than usual`
          ],
          whatToDo: [
            `Prioritise sleep this week — aim for 8 hours`,
            `Pull back caffeine in the afternoon`,
            `Take a real rest day, not an active one`
          ]
        }
      },
      risk: {
        coach: {
          headline: `Recovery in the red`,
          why: [
            `Wellbeing ${fmt(m.wellbeing, "/5")} — well below the safe band`,
            `Stress, sleep deficit, or pain flags compounding`,
            `Progression here will backfire`
          ],
          whatToDo: [
            `Insert a deload immediately`,
            `Direct message to triage what's going on`,
            `Hold any planned PRs until wellbeing recovers`
          ]
        },
        athlete: {
          headline: `Your body needs a reset`,
          why: [
            `Recovery markers are well below your baseline`,
            `Pushing through here usually leads to injury`
          ],
          whatToDo: [
            `Take an extra rest day this week`,
            `Sleep, food, water — back to basics`,
            `Talk to your coach about what's going on`
          ]
        }
      },
      muted: {
        coach: {
          headline: `No recent check-ins`,
          why: [`Need at least one check-in in the last 28 days`],
          whatToDo: [`Nudge the athlete to submit a check-in`]
        },
        athlete: {
          headline: `Submit a check-in to see recovery`,
          why: [`Recovery is calculated from your weekly check-ins`],
          whatToDo: [`Submit this week's check-in — it takes a minute`]
        }
      }
    }
  };
}

// Per-pillar display labels for the generic fallback copy. Keeps the
// fallback headlines specific ("Body is tracking the goal") instead of
// generic ("Pillar is in the green") for pillar keys not in the
// specific phrasebook.
const PILLAR_LABELS: Record<string, string> = {
  perf: "Performance",
  onerm: "1-rep max",
  load: "Load",
  adapt: "Adaptation",
  precision: "Precision",
  body: "Body composition",
  pace: "Pace",
  recovery: "Recovery",
  adherence: "Adherence",
  ftp: "FTP",
  splits: "Splits",
  wods: "WODs",
  availability: "Availability",
  consistency: "Consistency",
  strength: "Strength",
  cardio: "Cardio",
  sleep: "Sleep",
  mood: "Mood"
};

function genericCopy(
  pillarKey: string,
  tone: "good" | "warn" | "risk" | "muted",
  audience: Audience,
  athleteName: string
): InsightCopy {
  const label = PILLAR_LABELS[pillarKey] ?? "This pillar";
  const labelLower = label.toLowerCase();
  if (tone === "good") {
    return audience === "coach"
      ? {
          headline: `${label} on track`,
          why: [
            `Inside the healthy band`,
            `No recent alerts`
          ],
          whatToDo: [
            `Hold the plan`,
            `Try a benchmark this week`
          ]
        }
      : {
          headline: `${label} on track`,
          why: [
            `Recent data looks good`
          ],
          whatToDo: [
            `Keep doing what's working`,
            `Stay on the plan`
          ]
        };
  }
  if (tone === "warn") {
    return audience === "coach"
      ? {
          headline: `${label} drifting`,
          why: [
            `Slid out of the green band`,
            `Small adjustment, not a reset`
          ],
          whatToDo: [
            `Tweak the next session`,
            `Re-check in 1–2 data points`
          ]
        }
      : {
          headline: `${label} needs a nudge`,
          why: [
            `Numbers slid a bit`
          ],
          whatToDo: [
            `Stick to the plan this week`,
            `Recover hard`
          ]
        };
  }
  if (tone === "risk") {
    return audience === "coach"
      ? {
          headline: `${label} at risk`,
          why: [
            `Outside the safe range`,
            `Other pillars may follow`
          ],
          whatToDo: [
            `Intervene this week`,
            `Adjust the program now`
          ]
        }
      : {
          headline: `${label} needs attention`,
          why: [
            `Outside the healthy range`
          ],
          whatToDo: [
            `Talk to your coach`,
            `Prioritise recovery`
          ]
        };
  }
  // muted
  return audience === "coach"
    ? {
        headline: `Not enough data yet`,
        why: [`Need more logged sessions`],
        whatToDo: [
          `Encourage consistent logging`
        ]
      }
    : {
        headline: `A bit more data needed`,
        why: [`Fills in as you log`],
        whatToDo: [
          `Log every session — even short ones`,
          `Submit your weekly check-in`
        ]
      };
}

export function insightsFor(
  pillarKey: string,
  ctx: PillarContext,
  derivedMetrics: Metrics,
  audience: Audience,
  tone: Tone = "info"
): InsightCopy {
  const t = pickTone(tone);
  const name = ctx.client.name.split(" ")[0] || ctx.client.name;
  const book = loadBook(derivedMetrics, name);
  const pillarBook = book[pillarKey];
  if (pillarBook && pillarBook[t]) {
    return pillarBook[t]![audience];
  }
  return genericCopy(pillarKey, t, audience, name);
}
