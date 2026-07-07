/**
 * Simple in-memory, IP-based rate limiter.
 *
 * Suitable for a hackathon / single-region Vercel demo. It is NOT durable:
 * counters live in the server process memory and reset on cold start or when
 * scaling to multiple instances. For production use a shared store (Redis,
 * Upstash, etc.) instead.
 *
 * Only *real* Gemini calls are metered — FAQ and cache hits never call this,
 * so they do not consume a citizen's quota.
 */

const WINDOW_MS = 60_000; // 1 minute
const MAX_REQUESTS = 4; // real AI calls per IP per window

type RateLimitEntry = {
  count: number;
  resetAt: number; // epoch ms when the window resets
};

const store = new Map<string, RateLimitEntry>();

export type RateLimitResult = {
  allowed: boolean;
  /** Requests remaining in the current window. */
  remaining: number;
  /** Epoch ms when the current window resets. */
  resetAt: number;
  /** Seconds the client should wait before retrying (0 when allowed). */
  retryAfterSeconds: number;
};

/** Opportunistically drop expired entries so the map does not grow unbounded. */
function cleanup(now: number): void {
  if (store.size < 500) return;
  for (const [key, entry] of store) {
    if (now >= entry.resetAt) store.delete(key);
  }
}

/**
 * Record a request for the given IP and report whether it is allowed.
 */
export function rateLimit(ip: string): RateLimitResult {
  const now = Date.now();
  cleanup(now);

  const entry = store.get(ip);

  // No window yet, or the previous window has expired -> start fresh.
  if (!entry || now >= entry.resetAt) {
    const resetAt = now + WINDOW_MS;
    store.set(ip, { count: 1, resetAt });
    return {
      allowed: true,
      remaining: MAX_REQUESTS - 1,
      resetAt,
      retryAfterSeconds: 0,
    };
  }

  // Window is active but the limit is already reached.
  if (entry.count >= MAX_REQUESTS) {
    return {
      allowed: false,
      remaining: 0,
      resetAt: entry.resetAt,
      retryAfterSeconds: Math.max(1, Math.ceil((entry.resetAt - now) / 1000)),
    };
  }

  // Window is active and there is room -> count it.
  entry.count += 1;
  return {
    allowed: true,
    remaining: MAX_REQUESTS - entry.count,
    resetAt: entry.resetAt,
    retryAfterSeconds: 0,
  };
}

export const RATE_LIMIT_CONFIG = {
  windowMs: WINDOW_MS,
  maxRequests: MAX_REQUESTS,
} as const;
