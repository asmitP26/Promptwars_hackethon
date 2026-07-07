/**
 * Global (per-process) quota guard for real Gemini calls.
 *
 * Two protections:
 *   1. Daily call limit  — caps total Gemini calls per server day.
 *   2. Cooldown interval — enforces a minimum gap between real Gemini calls
 *      to avoid burning through per-minute (RPM) limits.
 *
 * State is in-memory only. On Vercel, serverless memory can reset between cold
 * starts (so counts may effectively restart), but this still protects the key
 * during a warm runtime and across bursts within a single instance — which is
 * exactly when an evaluator hammering the demo would otherwise exhaust quota.
 *
 * IMPORTANT: this guard never sleeps/waits. If a call is not allowed, the route
 * returns a fallback answer immediately.
 */

const DEFAULT_DAILY_LIMIT = 180;
const DEFAULT_MIN_SECONDS_BETWEEN_CALLS = 10;

let dailyCallCount = 0;
let currentDayKey = "";
let lastGeminiCallAt = 0; // epoch ms of the last recorded real call

/** Server-local date key (YYYY-MM-DD) used to detect a day rollover. */
function todayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Parse a positive integer env var, falling back to a default. */
function readPositiveInt(value: string | undefined, fallback: number): number {
  if (!value) return fallback;
  const n = Number.parseInt(value, 10);
  return Number.isFinite(n) && n > 0 ? n : fallback;
}

function getDailyLimit(): number {
  return readPositiveInt(process.env.GEMINI_DAILY_CALL_LIMIT, DEFAULT_DAILY_LIMIT);
}

function getMinSecondsBetweenCalls(): number {
  return readPositiveInt(
    process.env.GEMINI_MIN_SECONDS_BETWEEN_CALLS,
    DEFAULT_MIN_SECONDS_BETWEEN_CALLS,
  );
}

/** Reset the daily counter if the server date has changed. */
function rollDayIfNeeded(): void {
  const key = todayKey();
  if (key !== currentDayKey) {
    currentDayKey = key;
    dailyCallCount = 0;
  }
}

export type QuotaDecision = {
  allowed: boolean;
  reason?: "daily-limit" | "cooldown";
  /** Seconds the caller should wait before the next real call (cooldown only). */
  waitSeconds?: number;
};

/** Whole seconds remaining before the cooldown allows another real call. */
function cooldownSecondsRemaining(): number {
  if (lastGeminiCallAt <= 0) return 0;
  const minSeconds = getMinSecondsBetweenCalls();
  const elapsedSeconds = (Date.now() - lastGeminiCallAt) / 1000;
  if (elapsedSeconds >= minSeconds) return 0;
  return Math.max(1, Math.ceil(minSeconds - elapsedSeconds));
}

/**
 * Decide whether a real Gemini call is allowed right now.
 * Does NOT record the call — call {@link recordGeminiCall} after a real attempt.
 */
export function canCallGemini(): QuotaDecision {
  rollDayIfNeeded();

  if (dailyCallCount >= getDailyLimit()) {
    return { allowed: false, reason: "daily-limit" };
  }

  const waitSeconds = cooldownSecondsRemaining();
  if (waitSeconds > 0) {
    return { allowed: false, reason: "cooldown", waitSeconds };
  }

  return { allowed: true };
}

/** Record that a real Gemini call was made (increments count, sets timestamp). */
export function recordGeminiCall(): void {
  rollDayIfNeeded();
  dailyCallCount += 1;
  lastGeminiCallAt = Date.now();
}

/** Read-only usage snapshot (useful for debugging / an admin badge). */
export function getUsageStats(): {
  dailyCallCount: number;
  dailyLimit: number;
  minSecondsBetweenCalls: number;
  secondsUntilNextCall: number;
} {
  rollDayIfNeeded();
  return {
    dailyCallCount,
    dailyLimit: getDailyLimit(),
    minSecondsBetweenCalls: getMinSecondsBetweenCalls(),
    secondsUntilNextCall: cooldownSecondsRemaining(),
  };
}
