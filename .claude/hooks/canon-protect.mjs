#!/usr/bin/env node
// Block edits/writes to docs/v1/** unless CLAUDE_ALLOW_CANON_EDIT=1.
// Canon = numbered docs/v1/NN_*.md, single source of truth.

import { readFileSync } from "node:fs";

let input;
try {
  input = JSON.parse(readFileSync(0, "utf8"));
} catch {
  process.exit(0);
}

const filePath =
  input?.tool_input?.file_path ||
  input?.tool_input?.path ||
  "";

const isCanon =
  filePath.includes("/docs/v1/") &&
  !filePath.includes("/docs/v1/_design-canvas/");

if (isCanon && process.env.CLAUDE_ALLOW_CANON_EDIT !== "1") {
  console.error(
    `BLOCKED by canon-protect hook.\n` +
      `  Target: ${filePath}\n` +
      `  Reason: docs/v1/ is the single source of truth and must not be edited silently.\n` +
      `  Override: re-run the request after setting CLAUDE_ALLOW_CANON_EDIT=1 in the shell\n` +
      `            (e.g. \`CLAUDE_ALLOW_CANON_EDIT=1 claude\`).\n` +
      `  Or: edit the doc by hand and ask Claude to verify.`,
  );
  process.exit(2);
}

process.exit(0);
