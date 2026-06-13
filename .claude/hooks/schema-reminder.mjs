#!/usr/bin/env node
// Soft reminder when prisma/schema.prisma is being edited.

import { readFileSync } from "node:fs";

let input;
try {
  input = JSON.parse(readFileSync(0, "utf8"));
} catch {
  process.exit(0);
}

const filePath = input?.tool_input?.file_path || "";

if (filePath.endsWith("prisma/schema.prisma")) {
  console.error(
    `REMINDER: schema.prisma edit detected.\n` +
      `  → Update docs/v1/06_DATA_MODEL.md to match (set CLAUDE_ALLOW_CANON_EDIT=1 first).\n` +
      `  → Run \`npm run db:push\` to apply.\n` +
      `  → Run \`npm run build\` to regenerate the Prisma client and type-check all routes.`,
  );
}

process.exit(0);
