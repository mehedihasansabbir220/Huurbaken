/*
 * Lightweight abuse protection for the lead forms (no captcha friction).
 * Note: the rate limit lives in memory, so on serverless hosting it is per instance and best-effort.
 * A production setup would back it with a shared store (e.g. Netlify Blobs / Upstash).
 */

export const MIN_FILL_MS = 3000;
export const RATE_LIMIT = 5;
export const RATE_WINDOW_MS = 10 * 60_000;

export type GuardInput = { honeypot: string; startedAt: number; ip: string; now?: number; limit?: number };
export type GuardResult = { ok: true } | { ok: false; reason: 'honeypot' | 'too_fast' | 'rate_limited' };

const hits = new Map<string, number[]>();

export function checkGuard({ honeypot, startedAt, ip, now = Date.now(), limit = RATE_LIMIT }: GuardInput): GuardResult {
  if (honeypot.trim() !== '') return { ok: false, reason: 'honeypot' };

  const elapsed = now - startedAt;
  if (!Number.isFinite(elapsed) || elapsed < MIN_FILL_MS) return { ok: false, reason: 'too_fast' };

  const recent = (hits.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  if (recent.length >= limit) {
    hits.set(ip, recent);
    return { ok: false, reason: 'rate_limited' };
  }
  recent.push(now);
  hits.set(ip, recent);
  return { ok: true };
}

/** Test helper: clears the in-memory rate-limit store. */
export function __resetGuard() {
  hits.clear();
}
