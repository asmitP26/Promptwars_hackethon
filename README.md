# Smart Bharat — AI-Powered Civic Companion

Smart Bharat is a GenAI-powered civic assistance platform that helps citizens
access government services, report public issues, track complaints, find
relevant schemes, check document readiness, and receive multilingual guidance
through a simple AI companion.

> Built for **PromptWars 2026**. API-safe, Vercel-ready, citizen-first design.

---

## Problem Statement

Build a GenAI-powered web platform that helps citizens access government
services, report public issues, and receive personalized assistance through an
intelligent AI companion.

---

## Our Solution

Smart Bharat brings everyday civic tasks into one simple, accessible place:

- **AI Civic Assistant** — plain-language answers to civic questions
- **FAQ fallback system** — instant answers for common questions without AI
- **Public issue reporting** — structured complaints for local problems
- **AI complaint drafting** — turns rough notes into a clear complaint
- **Complaint tracking** — local Complaint ID, status, and timeline
- **Scheme recommendations** — personalized to the citizen's profile
- **Document readiness checker** — know what to carry before applying
- **Voice input** — speak your question instead of typing
- **Multilingual support** — guidance in major Indian languages
- **API-safe architecture** — the app keeps working even if the AI quota runs out

---

## Key Features

- Ask Smart Bharat AI
- FAQ autosuggestions
- API-safe fallback answers
- Report public issues
- AI-generated complaint draft
- Department and priority detection
- Complaint ID and tracking timeline
- Personalized scheme finder
- Document readiness checker
- Voice input
- Multilingual guidance
- Mobile-friendly design
- Vercel-ready deployment

---

## Tech Stack

- **Next.js** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **Gemini 2.5 Flash** (server-side, via `fetch`)
- **LocalStorage** (no database — complaint data stays on the device)
- **Vercel** (deployment)

---

## AI Safety and Quota Protection

The backend is layered so a limited or exhausted API key **cannot break the
demo**:

- **FAQ answers are returned before calling Gemini** — common questions never
  touch the API.
- **Cached answers avoid repeat Gemini calls** — the same question is not asked
  twice.
- **Only new custom queries call Gemini.**
- **A 10-second global cooldown** protects API usage between real calls.
- **A daily AI call guard** prevents excessive usage.
- **If Gemini fails or the quota is reached, Smart Bharat returns safe fallback
  guidance** instead of an error.
- **The API key is used only in the server-side API route** (`app/api/ai/route.ts`)
  and is never exposed to the browser.

Response `source` values make this transparent in the UI: `faq`, `cache`,
`gemini`, `fallback`, `rate-limit`, `daily-limit`, and `cooldown`.

---

## Environment Variables

```env
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash
GEMINI_DAILY_CALL_LIMIT=180
GEMINI_MIN_SECONDS_BETWEEN_CALLS=10
```

Only `GEMINI_API_KEY` is required; the rest have safe defaults.

> **Do not commit `.env.local`.** It is git-ignored. Never use a
> `NEXT_PUBLIC_` prefix for the key — that would expose it to the browser.

See [README_AI_SETUP.md](README_AI_SETUP.md) for full setup details.

---

## Local Setup

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

Create a `.env.local` file in the project root and add your Gemini key:

```env
GEMINI_API_KEY=your_gemini_api_key
GEMINI_MODEL=gemini-2.5-flash
GEMINI_DAILY_CALL_LIMIT=180
GEMINI_MIN_SECONDS_BETWEEN_CALLS=10
```

The app works even **without** a key — it falls back to FAQ and local guidance.

---

## Vercel Deployment

1. Push the code to a **public GitHub repository**.
2. Import the repo in **Vercel**.
3. Add the environment variables in **Vercel → Project Settings → Environment
   Variables** (same names as above, **without** `NEXT_PUBLIC_`).
4. **Redeploy** after adding the env vars (they are applied at build time).
5. Test the live deployment.

---

## Demo Flow

A quick path for judges to see everything:

1. **Ask:** "How do I get a birth certificate?" (instant FAQ answer)
2. **Report** a broken streetlight near a school.
3. **Copy** the generated Complaint ID.
4. **Track** the complaint status with that ID.
5. **Simulate Next Status** to advance the timeline.
6. Use the **Scheme Finder** with the "Rural farmer" quick profile.
7. Use the **Document Checker** for "Passport".
8. Try **voice input** in the Civic AI chat.

---

## Folder Structure

```
app/          # Next.js App Router: layout, landing page, /api/ai route
components/   # UI components (chat, report, tracker, schemes, documents, etc.)
lib/          # Logic: AI prompt, cache, rate limit, quota guard, FAQs,
              # complaints, schemes, documents
```

---

## Disclaimer

Smart Bharat provides general civic guidance. Official processes, eligibility,
timelines, and documents may vary by state, city, and department. Citizens
should verify final details on official government portals or local offices.
