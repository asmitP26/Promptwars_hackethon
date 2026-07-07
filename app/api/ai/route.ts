import { NextResponse } from "next/server";
import { buildCivicPrompt, CIVIC_MODES, type CivicMode } from "@/lib/aiPrompt";
import {
  findFallbackAnswer,
  GENERIC_FALLBACK,
  localizeFallbackAnswer,
} from "@/lib/fallbackAnswers";
import { rateLimit } from "@/lib/rateLimit";
import { getCachedAnswer, setCachedAnswer } from "@/lib/aiCache";
import { canCallGemini, recordGeminiCall } from "@/lib/quotaGuard";

// Always run on the server at request time (never statically optimized).
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_MESSAGE_LENGTH = 1500;
const DEFAULT_LANGUAGE = "English";
const DEFAULT_MODE: CivicMode = "general";
const DEFAULT_MODEL = "gemini-2.5-flash";
const GEMINI_TIMEOUT_MS = 20_000;
const AZURE_TIMEOUT_MS = 20_000;
const DEFAULT_AZURE_API_VERSION = "2025-01-01-preview";

type AiSource =
  | "gemini"
  | "azure"
  | "faq"
  | "cache"
  | "fallback"
  | "rate-limit"
  | "daily-limit"
  | "cooldown";

type Provider = "gemini" | "azure";

function azureConfigured(): boolean {
  return Boolean(
    process.env.AZURE_OPENAI_API_KEY &&
      process.env.AZURE_OPENAI_ENDPOINT &&
      process.env.AZURE_OPENAI_CHAT_DEPLOYMENT,
  );
}

function geminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY);
}

/**
 * Pick the AI provider.
 * - AI_PROVIDER=azure  -> Azure (if configured)
 * - AI_PROVIDER=gemini -> Gemini (if configured)
 * - AI_PROVIDER=auto (default) -> Azure when fully configured (e.g. local
 *   testing), otherwise Gemini (e.g. Vercel deployment).
 * Returns null when no provider is available (route then uses fallback).
 */
function selectProvider(): Provider | null {
  const pref = (process.env.AI_PROVIDER || "auto").toLowerCase();
  if (pref === "azure") return azureConfigured() ? "azure" : null;
  if (pref === "gemini") return geminiConfigured() ? "gemini" : null;
  if (azureConfigured()) return "azure";
  if (geminiConfigured()) return "gemini";
  return null;
}

type AiResponse = {
  answer: string;
  source: AiSource;
  matchedFaq: string | null;
  language: string;
  mode: CivicMode;
  waitSeconds: number;
};

/** Best-effort client IP for the in-memory rate limiter. */
function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "unknown";
}

function coerceMode(value: unknown): CivicMode {
  return typeof value === "string" && CIVIC_MODES.includes(value as CivicMode)
    ? (value as CivicMode)
    : DEFAULT_MODE;
}

function coerceLanguage(value: unknown): string {
  return typeof value === "string" && value.trim().length > 0
    ? value.trim()
    : DEFAULT_LANGUAGE;
}

/** Resolve a fallback answer: a matched FAQ if possible, else the generic one. */
function resolveFallback(message: string): {
  answer: string;
  matchedFaq: string | null;
} {
  const match = findFallbackAnswer(message);
  if (match) return { answer: match.answer, matchedFaq: match.title };
  return { answer: GENERIC_FALLBACK, matchedFaq: null };
}

/** Build a full AiResponse for a fallback-style source. */
function fallbackBody(
  message: string,
  source: Exclude<AiSource, "gemini" | "azure" | "faq" | "cache">,
  language: string,
  mode: CivicMode,
  waitSeconds = 0,
): AiResponse {
  const { answer, matchedFaq } = resolveFallback(message);
  return {
    answer: localizeFallbackAnswer(answer, language),
    source,
    matchedFaq,
    language,
    mode,
    waitSeconds,
  };
}

/**
 * Call Gemini via plain fetch. Returns the answer text, or null on any
 * non-200 / malformed / network / timeout condition so the caller can fall back.
 * Raw API errors are never surfaced — only safe, minimal logs on the server.
 */
async function callGemini(prompt: string): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("[ai] GEMINI_API_KEY is not set; using fallback.");
    return null;
  }

  const model = process.env.GEMINI_MODEL || DEFAULT_MODEL;
  const url = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), GEMINI_TIMEOUT_MS);

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ role: "user", parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 700,
        },
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      // Log status only — never expose raw API error details to the user.
      console.warn(`[ai] Gemini responded with status ${res.status}.`);
      return null;
    }

    const data: unknown = await res.json();
    const text = extractGeminiText(data);
    if (!text) {
      console.warn("[ai] Gemini response had no usable text.");
      return null;
    }
    return text;
  } catch (error) {
    // Log a safe, minimal message (name only) — no request/response bodies.
    const name = error instanceof Error ? error.name : "UnknownError";
    console.warn(`[ai] Gemini request failed: ${name}.`);
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

/** Safely pull the generated text out of Gemini's response shape. */
function extractGeminiText(data: unknown): string | null {
  if (typeof data !== "object" || data === null) return null;
  const candidates = (data as { candidates?: unknown }).candidates;
  if (!Array.isArray(candidates) || candidates.length === 0) return null;

  const parts = (candidates[0] as { content?: { parts?: unknown } })?.content
    ?.parts;
  if (!Array.isArray(parts)) return null;

  const text = parts
    .map((part) =>
      typeof (part as { text?: unknown }).text === "string"
        ? (part as { text: string }).text
        : "",
    )
    .join("")
    .trim();

  return text.length > 0 ? text : null;
}

/**
 * Call Azure OpenAI (chat completions) via plain fetch. Returns the answer
 * text, or null on any failure so the caller can fall back. Used mainly for
 * local testing where the Gemini endpoint may be blocked by a corporate proxy.
 */
async function callAzureOpenAI(
  systemPrompt: string,
  userMessage: string,
): Promise<string | null> {
  const apiKey = process.env.AZURE_OPENAI_API_KEY;
  const endpoint = process.env.AZURE_OPENAI_ENDPOINT;
  const deployment = process.env.AZURE_OPENAI_CHAT_DEPLOYMENT;
  if (!apiKey || !endpoint || !deployment) {
    console.warn("[ai] Azure OpenAI is not fully configured; using fallback.");
    return null;
  }

  const apiVersion =
    process.env.AZURE_OPENAI_API_VERSION || DEFAULT_AZURE_API_VERSION;
  const base = endpoint.replace(/\/+$/, "");
  const url = `${base}/openai/deployments/${deployment}/chat/completions?api-version=${apiVersion}`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), AZURE_TIMEOUT_MS);

  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "api-key": apiKey },
      body: JSON.stringify({
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userMessage },
        ],
        temperature: 0.3,
        max_tokens: 700,
      }),
      signal: controller.signal,
    });

    if (!res.ok) {
      // Log status only — never expose raw API error details to the user.
      console.warn(`[ai] Azure OpenAI responded with status ${res.status}.`);
      return null;
    }

    const data: unknown = await res.json();
    const text = extractOpenAIChatText(data);
    if (!text) {
      console.warn("[ai] Azure OpenAI response had no usable text.");
      return null;
    }
    return text;
  } catch (error) {
    const name = error instanceof Error ? error.name : "UnknownError";
    console.warn(`[ai] Azure OpenAI request failed: ${name}.`);
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

/** Safely pull the assistant text out of an OpenAI-style chat response. */
function extractOpenAIChatText(data: unknown): string | null {
  if (typeof data !== "object" || data === null) return null;
  const choices = (data as { choices?: unknown }).choices;
  if (!Array.isArray(choices) || choices.length === 0) return null;

  const content = (choices[0] as { message?: { content?: unknown } })?.message
    ?.content;
  if (typeof content !== "string") return null;

  const text = content.trim();
  return text.length > 0 ? text : null;
}

/** Dispatch a prompt to the chosen provider. */
async function callProvider(
  provider: Provider,
  prompt: string,
): Promise<string | null> {
  if (provider === "azure") {
    return callAzureOpenAI(
      "You are Smart Bharat, a helpful and trustworthy AI civic companion for citizens of India. Carefully follow the instructions in the user's message.",
      prompt,
    );
  }
  return callGemini(prompt);
}

export async function POST(request: Request): Promise<NextResponse> {
  // 1. Parse JSON body.
  let payload: unknown;
  try {
    payload = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (typeof payload !== "object" || payload === null) {
    return NextResponse.json(
      { error: "Request body must be a JSON object." },
      { status: 400 },
    );
  }

  const {
    message,
    language: rawLanguage,
    mode: rawMode,
    forceAI: rawForceAI,
  } = payload as {
    message?: unknown;
    language?: unknown;
    mode?: unknown;
    forceAI?: unknown;
  };

  // 2. Validate input.
  if (typeof message !== "string" || message.trim().length === 0) {
    return NextResponse.json(
      { error: "A non-empty 'message' string is required." },
      { status: 400 },
    );
  }
  if (message.length > MAX_MESSAGE_LENGTH) {
    return NextResponse.json(
      { error: `'message' must be at most ${MAX_MESSAGE_LENGTH} characters.` },
      { status: 400 },
    );
  }

  const language = coerceLanguage(rawLanguage);
  const mode = coerceMode(rawMode);
  const forceAI = rawForceAI === true;
  const cleanMessage = message.trim();

  // 3. FAQ-first (quota saver): a confident FAQ match answers instantly and
  //    NEVER calls the AI. Skipped when the user explicitly forces AI.
  if (!forceAI) {
    const faq = findFallbackAnswer(cleanMessage);
    if (faq) {
      const body: AiResponse = {
        answer: localizeFallbackAnswer(faq.answer, language),
        source: "faq",
        matchedFaq: faq.title,
        language,
        mode,
        waitSeconds: 0,
      };
      return NextResponse.json(body, { status: 200 });
    }
  }

  // 4. Cache (quota saver): identical message+language+mode returns instantly.
  const cached = getCachedAnswer(cleanMessage, language, mode);
  if (cached) {
    const body: AiResponse = {
      answer: cached,
      source: "cache",
      matchedFaq: null,
      language,
      mode,
      waitSeconds: 0,
    };
    return NextResponse.json(body, { status: 200 });
  }

  // 5. No provider configured -> safe fallback (no guard tokens consumed).
  const provider = selectProvider();
  if (!provider) {
    return NextResponse.json(
      fallbackBody(cleanMessage, "fallback", language, mode),
      { status: 200 },
    );
  }

  // 6. Per-IP rate limit (only real AI attempts reach here).
  const ip = getClientIp(request);
  const limit = rateLimit(ip);
  if (!limit.allowed) {
    return NextResponse.json(
      fallbackBody(cleanMessage, "rate-limit", language, mode),
      { status: 200, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  // 7. Global quota guard: daily cap + cooldown. Never sleeps — returns a
  //    fallback immediately when a call is not allowed.
  const guard = canCallGemini();
  if (!guard.allowed) {
    if (guard.reason === "daily-limit") {
      return NextResponse.json(
        fallbackBody(cleanMessage, "daily-limit", language, mode),
        { status: 200 },
      );
    }
    // Cooldown: tell the client how long until a real AI call is allowed.
    return NextResponse.json(
      fallbackBody(cleanMessage, "cooldown", language, mode, guard.waitSeconds ?? 0),
      { status: 200 },
    );
  }

  // 8. Call the selected provider; on success cache the answer, THEN record the
  //    real call so the cooldown window starts from the completed call.
  const prompt = buildCivicPrompt(cleanMessage, language, mode);
  const aiText = await callProvider(provider, prompt);

  if (aiText) {
    setCachedAnswer(cleanMessage, language, mode, aiText);
    recordGeminiCall();
    const body: AiResponse = {
      answer: aiText,
      source: provider === "azure" ? "azure" : "gemini",
      matchedFaq: null,
      language,
      mode,
      waitSeconds: 0,
    };
    return NextResponse.json(body, { status: 200 });
  }

  return NextResponse.json(
    fallbackBody(cleanMessage, "fallback", language, mode),
    { status: 200 },
  );
}
