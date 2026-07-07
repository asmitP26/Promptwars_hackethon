/**
 * Tiny in-memory answer cache for Smart Bharat.
 *
 * Purpose: avoid repeat Gemini calls for identical questions during a demo,
 * which protects the API quota. This is process-memory only (it resets on cold
 * start and is not shared across instances) — acceptable for a hackathon on
 * Vercel. For production use a shared store (Redis / Upstash).
 */

const TTL_MS = 30 * 60_000; // entries live 30 minutes
const MAX_ENTRIES = 200; // simple cap to bound memory

type CacheEntry = {
  answer: string;
  expiresAt: number;
};

const store = new Map<string, CacheEntry>();

/** Build a stable cache key from the question, language, and mode. */
export function makeCacheKey(
  message: string,
  language: string,
  mode: string,
): string {
  return `${mode}::${language.toLowerCase()}::${message.trim().toLowerCase()}`;
}

/** Return a cached answer if present and not expired, else null. */
export function getCachedAnswer(
  message: string,
  language: string,
  mode: string,
): string | null {
  const key = makeCacheKey(message, language, mode);
  const entry = store.get(key);
  if (!entry) return null;

  if (Date.now() >= entry.expiresAt) {
    store.delete(key);
    return null;
  }
  return entry.answer;
}

/** Store an answer for a question. Evicts the oldest entry when full. */
export function setCachedAnswer(
  message: string,
  language: string,
  mode: string,
  answer: string,
): void {
  const key = makeCacheKey(message, language, mode);

  if (store.size >= MAX_ENTRIES && !store.has(key)) {
    // Map preserves insertion order, so the first key is the oldest.
    const oldest = store.keys().next().value;
    if (oldest !== undefined) store.delete(oldest);
  }

  store.set(key, { answer, expiresAt: Date.now() + TTL_MS });
}
