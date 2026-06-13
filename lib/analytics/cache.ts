// Per-request memoization. We key by the React `cache` symbol when available
// (Next.js server components) and fall back to a Map when called from plain
// route handlers or scripts. Process-global, but values are tiny and keyed by
// id+timestamp bucket so staleness is bounded.

import type { PillarContext } from "./types";

type Entry<T> = { value: T; expires: number };

const TTL_MS = 5_000; // 5s — enough to dedupe a single render pass

const contextStore = new Map<string, Entry<PillarContext>>();

export function getCachedContext(clientId: string): PillarContext | undefined {
  const hit = contextStore.get(clientId);
  if (!hit) return undefined;
  if (hit.expires < Date.now()) {
    contextStore.delete(clientId);
    return undefined;
  }
  return hit.value;
}

export function setCachedContext(clientId: string, value: PillarContext): void {
  contextStore.set(clientId, { value, expires: Date.now() + TTL_MS });
}

export function invalidateContext(clientId: string): void {
  contextStore.delete(clientId);
}

export function clearAnalyticsCache(): void {
  contextStore.clear();
}
