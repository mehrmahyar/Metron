#!/usr/bin/env node
// On any .ts/.tsx Edit/Write, mark the session as "ts-dirty" so the Stop hook
// knows to run typecheck. Cheap (no compile) — runs after every code edit.

import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const markerPath = resolve(here, "../state/ts-dirty");

let input;
try {
  input = JSON.parse(readFileSync(0, "utf8"));
} catch {
  process.exit(0);
}

const filePath = input?.tool_input?.file_path || "";

if (/\.(ts|tsx)$/.test(filePath)) {
  mkdirSync(dirname(markerPath), { recursive: true });
  writeFileSync(markerPath, `${Date.now()}\n${filePath}\n`);
}

process.exit(0);
