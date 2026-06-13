#!/usr/bin/env node
// If any .ts/.tsx was edited this session, run `tsc --noEmit` before Claude
// declares done. Surfaces type errors as a non-blocking warning to Claude.

import { existsSync, unlinkSync } from "node:fs";
import { execSync } from "node:child_process";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const markerPath = resolve(here, "../state/ts-dirty");
const repoRoot = resolve(here, "../..");

if (!existsSync(markerPath)) process.exit(0);

try {
  execSync("npx tsc --noEmit", {
    cwd: repoRoot,
    stdio: "pipe",
    encoding: "utf8",
  });
  // success → clear marker
  try { unlinkSync(markerPath); } catch {}
  process.exit(0);
} catch (err) {
  const out = (err.stdout || "") + (err.stderr || "");
  console.error(
    `STOP-GATE: \`npx tsc --noEmit\` failed before Claude could declare done.\n` +
      `Fix the type errors below, then continue. Marker NOT cleared — gate will re-run.\n` +
      `\n${out.split("\n").slice(-30).join("\n")}`,
  );
  // exit 2 = block + feed message back to Claude
  process.exit(2);
}
