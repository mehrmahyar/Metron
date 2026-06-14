import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { getProgramDetail } from "@/lib/data";

export const dynamic = "force-dynamic";

// Resolve a program the coach is allowed to mutate. System built-ins
// (`builtIn: true`, no owning coach interaction) are read-only.
async function ownedProgram(id: string, coachId: string) {
  const program = await db.program.findUnique({ where: { id } });
  if (!program) return { error: "not found", status: 404 as const, program: null };
  if (program.coachId !== coachId) {
    return { error: "forbidden", status: 403 as const, program: null };
  }
  return { error: null, status: 200 as const, program };
}

// Read a program's full tree. A coach may read their own programs; built-in
// templates are readable by any signed-in coach (so they can be cloned).
export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session || session.role !== "COACH" || !session.coachId) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }
  const { id } = await ctx.params;
  const program = await db.program.findUnique({ where: { id } });
  if (!program) return NextResponse.json({ error: "not found" }, { status: 404 });
  if (program.coachId !== session.coachId && !program.builtIn) {
    return NextResponse.json({ error: "forbidden" }, { status: 403 });
  }

  const detail = await getProgramDetail(id);
  return NextResponse.json(detail);
}

// ─── Tree payload validation (hand-rolled — small surface) ──────────────────
// Shapes accepted by PUT. IDs in the payload are ignored: the tree is fully
// rebuilt for the program inside a transaction, so the builder can send a
// freshly-edited tree without tracking which rows already exist. Nothing
// outside the week→block→exercise subtree references these ids (WorkoutLog
// stores weekIndex/dayIndex/blockIndex as plain ints, not FKs), so a rebuild
// is safe and leaves assignments + logs untouched.

type ExerciseInput = {
  name: string;
  exerciseLibId: string | null;
  sets: number;
  reps: number;
  loadKg: number | null;
  rpe: number | null;
  restSec: number | null;
  notes: string | null;
  order: number;
  // Richer prescription descriptors (additive; defaults keep old payloads valid).
  loadMode: string;
  repsMax: number | null;
  tempo: string | null;
  scheme: string;
  groupId: string | null;
  groupOrder: number | null;
  setsJson: string | null;
  purpose: string | null;
};
type BlockInput = {
  dayIndex: number;
  name: string;
  order: number;
  focus: string | null;
  exercises: ExerciseInput[];
};
type WeekInput = { weekIndex: number; name: string; blocks: BlockInput[] };

// Accepted enum values; anything else falls back to the safe default.
const LOAD_MODES = new Set(["kg", "pct1rm", "rpe", "rir"]);
const SCHEMES = new Set(["straight", "per_set", "superset", "amrap", "emom"]);

function num(v: unknown, fallback: number): number {
  const n = typeof v === "number" ? v : typeof v === "string" ? Number(v) : NaN;
  return Number.isFinite(n) ? n : fallback;
}
function optNum(v: unknown): number | null {
  if (v == null || v === "") return null;
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : null;
}
function clampInt(n: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, Math.round(n)));
}
// Optional clamped int (null passthrough for absent values).
function optClampInt(v: unknown, lo: number, hi: number): number | null {
  const n = optNum(v);
  return n == null ? null : clampInt(n, lo, hi);
}
// Trimmed string capped at `max`, or null when empty/absent.
function optStr(v: unknown, max: number): string | null {
  return typeof v === "string" && v.trim() ? v.trim().slice(0, max) : null;
}

// Validate the incoming per-set array (the builder sends `sets` as an array for
// scheme="per_set"). Each entry is clamped like the flat reps/load fields. Stored
// as a JSON string, or null when absent/empty/invalid so the flat path is used.
function parseSetsJson(v: unknown): string | null {
  if (!Array.isArray(v)) return null;
  const out: {
    reps: number;
    repsMax?: number;
    load?: number;
    rpe?: number;
    note?: string;
  }[] = [];
  for (const item of v) {
    if (!item || typeof item !== "object") continue;
    const o = item as Record<string, unknown>;
    const reps = optNum(o.reps);
    if (reps == null) continue; // reps is required per set
    const set: { reps: number; repsMax?: number; load?: number; rpe?: number; note?: string } = {
      reps: clampInt(reps, 0, 1000)
    };
    const repsMax = optNum(o.repsMax);
    if (repsMax != null) set.repsMax = clampInt(repsMax, 0, 1000);
    const load = optNum(o.load);
    if (load != null) set.load = Math.max(0, Math.min(10000, load));
    const rpe = optNum(o.rpe);
    if (rpe != null) set.rpe = Math.max(0, Math.min(10, rpe));
    const note = optStr(o.note, 200);
    if (note) set.note = note;
    out.push(set);
  }
  return out.length ? JSON.stringify(out) : null;
}

// Validate + normalise the tree. Returns null on a structural problem (caller
// turns that into a 400). Empty `weeks: []` is valid — it clears the program.
function parseTree(raw: unknown): WeekInput[] | null {
  if (!Array.isArray(raw)) return null;
  const weeks: WeekInput[] = [];
  for (const w of raw) {
    if (!w || typeof w !== "object") return null;
    const wk = w as Record<string, unknown>;
    if (!Array.isArray(wk.blocks)) return null;
    const blocks: BlockInput[] = [];
    for (const b of wk.blocks) {
      if (!b || typeof b !== "object") return null;
      const bl = b as Record<string, unknown>;
      if (typeof bl.name !== "string" || !bl.name.trim()) return null;
      if (!Array.isArray(bl.exercises)) return null;
      const exercises: ExerciseInput[] = [];
      for (const e of bl.exercises) {
        if (!e || typeof e !== "object") return null;
        const ex = e as Record<string, unknown>;
        if (typeof ex.name !== "string" || !ex.name.trim()) return null;
        const loadMode = typeof ex.loadMode === "string" && LOAD_MODES.has(ex.loadMode) ? ex.loadMode : "kg";
        const scheme = typeof ex.scheme === "string" && SCHEMES.has(ex.scheme) ? ex.scheme : "straight";
        exercises.push({
          name: ex.name.trim().slice(0, 120),
          exerciseLibId:
            typeof ex.exerciseLibId === "string" && ex.exerciseLibId ? ex.exerciseLibId : null,
          sets: clampInt(num(ex.sets, 3), 1, 50),
          reps: clampInt(num(ex.reps, 8), 1, 1000),
          loadKg: optNum(ex.loadKg),
          rpe: optNum(ex.rpe),
          restSec: ex.restSec == null || ex.restSec === "" ? null : clampInt(num(ex.restSec, 0), 0, 7200),
          notes: typeof ex.notes === "string" && ex.notes.trim() ? ex.notes.trim().slice(0, 500) : null,
          order: clampInt(num(ex.order, exercises.length), 0, 9999),
          loadMode,
          repsMax: optClampInt(ex.repsMax, 0, 1000),
          tempo: optStr(ex.tempo, 8),
          scheme,
          groupId: optStr(ex.groupId, 64),
          groupOrder: optClampInt(ex.groupOrder, 0, 99),
          // Builder may send the per-set detail under `sets` (array) or `setsJson`.
          setsJson: parseSetsJson(Array.isArray(ex.sets) ? ex.sets : ex.setsJson),
          purpose: optStr(ex.purpose, 500)
        });
      }
      blocks.push({
        dayIndex: clampInt(num(bl.dayIndex, 0), 0, 6), // 0=Mon … 6=Sun
        name: bl.name.trim().slice(0, 120),
        order: clampInt(num(bl.order, blocks.length), 0, 9999),
        focus: optStr(bl.focus, 200),
        exercises
      });
    }
    weeks.push({
      weekIndex: clampInt(num(wk.weekIndex, weeks.length + 1), 1, 104),
      name: typeof wk.name === "string" ? wk.name.slice(0, 120) : "",
      blocks
    });
  }
  // weekIndex must be unique (DB enforces @@unique([programId, weekIndex])).
  const seen = new Set<number>();
  for (const w of weeks) {
    if (seen.has(w.weekIndex)) return null;
    seen.add(w.weekIndex);
  }
  return weeks;
}

// Optional metadata that PUT may carry alongside the tree (mirrors PATCH).
function parseMeta(body: Record<string, unknown>): Record<string, unknown> {
  const data: Record<string, unknown> = {};
  if (typeof body.name === "string" && body.name.trim()) data.name = body.name.trim();
  if (typeof body.summary === "string") data.summary = body.summary.slice(0, 200);
  if (typeof body.goal === "string") data.goal = body.goal;
  if (typeof body.level === "string") data.level = body.level;
  if (typeof body.sessionsPerWeek === "number") {
    data.sessionsPerWeek = clampInt(body.sessionsPerWeek, 1, 14);
  }
  if (typeof body.weeks === "number") data.weeks = clampInt(body.weeks, 1, 104);
  if (typeof body.draft === "boolean") data.draft = body.draft;
  return data;
}

// Full-tree write. Persists weeks → blocks → exercises for a program,
// reconciling by rebuilding the subtree inside a single transaction, and
// optionally updates program metadata in the same call. Returns the saved
// tree via getProgramDetail (the same shape the builder + logger read).
export async function PUT(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session || session.role !== "COACH" || !session.coachId) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }
  const { id } = await ctx.params;
  const { error, status, program } = await ownedProgram(id, session.coachId);
  if (error) return NextResponse.json({ error }, { status });

  const body = await req.json().catch(() => ({}));
  // Tree may arrive as `weeks` (preferred) or `tree`.
  const rawTree = (body as Record<string, unknown>).weeks ?? (body as Record<string, unknown>).tree;
  const tree = parseTree(rawTree);
  if (tree === null) {
    return NextResponse.json(
      { error: "Invalid program tree. Expected weeks[] → blocks[] (with name) → exercises[] (with name)." },
      { status: 400 }
    );
  }
  const meta = parseMeta(body as Record<string, unknown>);

  await db.$transaction(async (tx) => {
    if (Object.keys(meta).length > 0) {
      await tx.program.update({ where: { id: program!.id }, data: meta });
    }
    // Rebuild the subtree: cascade-delete existing weeks, recreate from payload.
    await tx.programWeek.deleteMany({ where: { programId: program!.id } });
    for (const w of tree) {
      await tx.programWeek.create({
        data: {
          programId: program!.id,
          weekIndex: w.weekIndex,
          name: w.name,
          blocks: {
            create: w.blocks.map((b) => ({
              dayIndex: b.dayIndex,
              name: b.name,
              order: b.order,
              focus: b.focus,
              exercises: {
                create: b.exercises.map((e) => ({
                  name: e.name,
                  exerciseLibId: e.exerciseLibId,
                  sets: e.sets,
                  reps: e.reps,
                  loadKg: e.loadKg,
                  rpe: e.rpe,
                  restSec: e.restSec,
                  notes: e.notes,
                  order: e.order,
                  loadMode: e.loadMode,
                  repsMax: e.repsMax,
                  tempo: e.tempo,
                  scheme: e.scheme,
                  groupId: e.groupId,
                  groupOrder: e.groupOrder,
                  setsJson: e.setsJson,
                  purpose: e.purpose
                }))
              }
            }))
          }
        }
      });
    }
  });

  const saved = await getProgramDetail(program!.id, session.coachId);
  return NextResponse.json(saved);
}

export async function PATCH(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session || session.role !== "COACH" || !session.coachId) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }
  const { id } = await ctx.params;
  const { error, status, program } = await ownedProgram(id, session.coachId);
  if (error) return NextResponse.json({ error }, { status });

  const body = await req.json().catch(() => ({}));
  const data: Record<string, unknown> = {};

  if (typeof body.name === "string" && body.name.trim()) {
    data.name = body.name.trim();
  }
  if (typeof body.summary === "string") {
    data.summary = body.summary.slice(0, 200);
  }
  if (typeof body.isTemplate === "boolean") {
    data.isTemplate = body.isTemplate;
    // Promoting a working program to a template clears its draft flag so it
    // reads as a finished, reusable asset.
    if (body.isTemplate) data.draft = false;
  }
  if (typeof body.archived === "boolean") {
    data.archived = body.archived;
  }
  if (typeof body.goal === "string") data.goal = body.goal;
  if (typeof body.level === "string") data.level = body.level;

  if (Object.keys(data).length === 0) {
    return NextResponse.json({ error: "nothing to update" }, { status: 400 });
  }

  const updated = await db.program.update({ where: { id: program!.id }, data });
  return NextResponse.json(updated);
}

export async function DELETE(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const session = await getSession();
  if (!session || session.role !== "COACH" || !session.coachId) {
    return NextResponse.json({ error: "Not signed in" }, { status: 401 });
  }
  const { id } = await ctx.params;
  const { error, status, program } = await ownedProgram(id, session.coachId);
  if (error) return NextResponse.json({ error }, { status });

  await db.program.delete({ where: { id: program!.id } });
  return NextResponse.json({ ok: true });
}
