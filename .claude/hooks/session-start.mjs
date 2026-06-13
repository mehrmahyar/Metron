#!/usr/bin/env node
// Print a concise session status line so Claude starts grounded.

import { existsSync, statSync, unlinkSync } from "node:fs";
import { execSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(here, "../..");
const markerPath = resolve(here, "../state/ts-dirty");

// Clear any stale ts-dirty marker from the prior session.
try { if (existsSync(markerPath)) unlinkSync(markerPath); } catch {}

const lines = ["", "=== Metron session start ==="];

const tryRun = (cmd) => {
  try {
    return execSync(cmd, { cwd: repoRoot, stdio: "pipe", encoding: "utf8" }).trim();
  } catch {
    return null;
  }
};

const branch = tryRun("git rev-parse --abbrev-ref HEAD 2>/dev/null");
if (branch) {
  lines.push(`Branch:    ${branch}`);
  const log = tryRun("git log --oneline -3 2>/dev/null");
  if (log) lines.push("Recent:", ...log.split("\n").map((l) => `  ${l}`));
  const status = tryRun("git status --porcelain 2>/dev/null");
  const changed = status ? status.split("\n").filter(Boolean).length : 0;
  lines.push(`Working:   ${changed} file${changed === 1 ? "" : "s"} modified`);
} else {
  lines.push("Git:       not a repo (consider `git init` for change tracking)");
}

const db = resolve(repoRoot, "prisma/dev.db");
if (existsSync(db)) {
  const kb = Math.round(statSync(db).size / 1024);
  lines.push(`DB:        prisma/dev.db (${kb} KB)`);
} else {
  lines.push(`DB:        MISSING — run \`npm run db:push && npm run db:seed\``);
}

lines.push(
  "Canon:     docs/v1/ is read-only (set CLAUDE_ALLOW_CANON_EDIT=1 to edit)",
  "Gate:      Stop hook runs `tsc --noEmit` if any .ts/.tsx was edited",
  "===========================",
  "",
);

console.log(lines.join("\n"));
process.exit(0);
