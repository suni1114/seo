import type { DiagnosticResult } from "@/lib/types";

const TTL_MS = 5 * 60 * 1000;
const MAX_ENTRIES = 100;

interface CacheEntry {
  result: DiagnosticResult;
  ts: number;
}

const cache = new Map<string, CacheEntry>();

export function getCached(key: string): DiagnosticResult | null {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.ts > TTL_MS) {
    cache.delete(key);
    return null;
  }
  return entry.result;
}

export function setCached(key: string, result: DiagnosticResult): void {
  if (cache.size >= MAX_ENTRIES) {
    let oldestKey: string | null = null;
    let oldestTs = Infinity;
    for (const [k, v] of cache) {
      if (v.ts < oldestTs) {
        oldestTs = v.ts;
        oldestKey = k;
      }
    }
    if (oldestKey !== null) cache.delete(oldestKey);
  }
  cache.set(key, { result, ts: Date.now() });
}
