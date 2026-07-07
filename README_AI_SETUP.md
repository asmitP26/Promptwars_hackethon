# Smart Bharat — AI Setup Guide (Gemini 2.5 Flash)

This guide explains how to configure the **Google Gemini** API key for the secure
AI backend, both locally and on Vercel, and how the built-in quota-safe design
keeps the app fully usable even when the API quota is reached.

> The AI backend uses **Gemini 2.5 Flash** via a plain `fetch` call (no SDK).
> Only `GEMINI_API_KEY` is required; the other three variables are optional and
> have safe defaults.

---

## 1. Local development: create `.env.local`

1. In the project root, copy the example file:

   ```bash
   cp .env.example .env.local
   ```

   On Windows PowerShell:

   ```powershell
   Copy-Item .env.example .env.local
   ```

2. Open `.env.local` and set your values:

   ```env
   GEMINI_API_KEY=your_actual_key
   GEMINI_MODEL=gemini-2.5-flash
   GEMINI_DAILY_CALL_LIMIT=180
   GEMINI_MIN_SECONDS_BETWEEN_CALLS=10
   ```

   - `GEMINI_API_KEY` — **required**. Get it from Google AI Studio.
   - `GEMINI_MODEL` — optional, defaults to `gemini-2.5-flash`.
   - `GEMINI_DAILY_CALL_LIMIT` — optional, defaults to `180`.
   - `GEMINI_MIN_SECONDS_BETWEEN_CALLS` — optional, defaults to `10`.

3. Restart the dev server so Next.js picks up the new variables:

   ```bash
   npm run dev
   ```

The key is read **only on the server** in [app/api/ai/route.ts](app/api/ai/route.ts)
via `process.env.GEMINI_API_KEY`. It is never sent to the browser.

---

## 2. Why you must NOT commit `.env.local`

- `.env.local` contains a **secret** API key. Committing it can leak the key,
  let others run up your quota/billing, and force you to revoke it.
- `.env*.local` is already listed in [.gitignore](.gitignore), so git ignores it.
- Only `.env.example` (placeholders, not a real key) is committed.

> Do **not** use `NEXT_PUBLIC_GEMINI_API_KEY`. The `NEXT_PUBLIC_` prefix bundles
> a value into client-side JavaScript, exposing the secret to everyone.

---

## 3. Add the variables on Vercel (Project Settings → Environment Variables)

1. Go to your project on **Vercel → Settings → Environment Variables**.
2. Add these variables:

   | Key                                | Value                     |
   | ---------------------------------- | ------------------------- |
   | `GEMINI_API_KEY`                   | your real Gemini API key  |
   | `GEMINI_MODEL`                     | `gemini-2.5-flash`        |
   | `GEMINI_DAILY_CALL_LIMIT`          | `180`                     |
   | `GEMINI_MIN_SECONDS_BETWEEN_CALLS` | `10`                      |

3. Select the environments (**Production**, and Preview/Development as needed).
4. Click **Save**.

> Keep the names exactly as above — **without** the `NEXT_PUBLIC_` prefix — so
> they stay server-only.

---

## 4. Redeploy after adding the variables

Environment variables are injected **at build/deploy time**. After adding or
changing them you must trigger a new deploy:

- Push a new commit, **or**
- In Vercel, open the latest deployment and choose **Redeploy**.

Until you redeploy, the app keeps the old configuration (and will use the
fallback FAQ answers if no key is active).

---

## 5. Quota-safe behaviour (important for evaluation)

The backend is layered so a limited or exhausted API key **cannot break the
demo**. A request flows through these layers, and only the last one spends quota:

1. **FAQ-first** — [lib/fallbackAnswers.ts](lib/fallbackAnswers.ts)
   If your question matches a stored FAQ and `forceAI` is `false`, the stored
   answer is returned instantly (`source: "faq"`). **No Gemini call is made.**
2. **Cache** — [lib/aiCache.ts](lib/aiCache.ts)
   If the same `message + language + mode` was answered recently (30-min TTL),
   the cached answer is returned (`source: "cache"`). **No Gemini call is made.**
3. **Per-IP rate limiter** — [lib/rateLimit.ts](lib/rateLimit.ts)
   Real AI calls are capped at **4 per minute per IP**. FAQ and cache hits do
   **not** count. If exceeded, a friendly fallback is returned
   (`source: "rate-limit"`).
4. **Daily limit guard** — [lib/quotaGuard.ts](lib/quotaGuard.ts)
   Total Gemini calls per server day are capped (default **180**). When reached,
   a fallback is returned (`source: "daily-limit"`).
5. **Cooldown guard** — [lib/quotaGuard.ts](lib/quotaGuard.ts)
   Allows only **one real Gemini call every 10 seconds** globally
   (`GEMINI_MIN_SECONDS_BETWEEN_CALLS`, default **10s**) to avoid burning
   per-minute (RPM) limits. If a call comes too soon, the app does **not** wait
   or pause the serverless function — it returns a safe fallback immediately
   (`source: "cooldown"`) with a `waitSeconds` value. The frontend shows a live
   countdown and disables only the "Use AI for detailed answer" button until it
   reaches zero; FAQ chips and cached answers keep working during cooldown.
6. **Gemini** — only called when a key exists, FAQ/cache missed, and all guards
   allow it (`source: "gemini"`). Successful answers are cached.
7. **Fallback** — if the key is missing, quota is exhausted, or any error/timeout
   occurs, a safe fallback answer is returned (`source: "fallback"`). Raw API
   errors are never shown to the user; only minimal, safe info is logged.

**"Use AI for detailed answer":** on a FAQ answer, this button re-sends the same
question with `forceAI: true`, which skips the FAQ shortcut and (quota
permitting) fetches a detailed Gemini answer, then caches it.

> If an evaluator tests the app many times, it stays fully usable in **safe
> guidance mode** — the UI clearly labels answers as FAQ / Cached / Safe Fallback
> / Rate Limited / Daily Limit / Cooldown so behaviour is transparent.

### Note on in-memory guards & Vercel

The rate limiter, cache, and quota guard are **in-memory**. On Vercel, serverless
memory can reset between cold starts (so counters may effectively restart), but
these guards still protect the key during warm runtime and traffic bursts — which
is exactly when quota would otherwise be exhausted. For strict production limits,
back them with a shared store (e.g. Redis / Upstash).

---

## API reference

**Endpoint:** `POST /api/ai`

**Request body:**

```json
{
  "message": "How do I get a birth certificate?",
  "language": "English",
  "mode": "general",
  "forceAI": false
}
```

- `message` — **required**, max **1500** characters.
- `language` — optional, defaults to `English`. Native answers supported for
  Hindi, Tamil, Kannada, Telugu, and Marathi.
- `mode` — optional, defaults to `general`. One of:
  `general | service | complaint | scheme | document | translate`.
- `forceAI` — optional, defaults to `false`. When `true`, skips the FAQ shortcut
  and asks Gemini directly (subject to key + rate limit + quota guards).

**Response body:**

```json
{
  "answer": "...",
  "source": "gemini | faq | cache | fallback | rate-limit | daily-limit | cooldown",
  "matchedFaq": "Birth certificate | null",
  "language": "English",
  "mode": "general",
  "waitSeconds": 0
}
```

- `waitSeconds` — seconds to wait before a detailed AI answer is available
  again. Non-zero only when `source` is `cooldown`; otherwise `0`.
