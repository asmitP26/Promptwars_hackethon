"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import ChatMessage, { type ChatMessageData } from "./ChatMessage";
import FAQSuggestions from "./FAQSuggestions";
import VoiceInputButton from "./VoiceInputButton";
import type { Source } from "./SourceBadge";

const LANGUAGES = [
  "English",
  "Hindi",
  "Tamil",
  "Kannada",
  "Telugu",
  "Marathi",
] as const;

const MODES = [
  { value: "general", label: "General Help" },
  { value: "service", label: "Government Service" },
  { value: "complaint", label: "Complaint Help" },
  { value: "scheme", label: "Scheme Finder" },
  { value: "document", label: "Document Help" },
] as const;

const MAX_LENGTH = 1500;
// Sources shown with a generic "safe guidance mode" note (cooldown handled separately).
const OTHER_SAFE_MODE_SOURCES: Source[] = ["rate-limit", "daily-limit"];

type Entry = ChatMessageData & { question?: string };

type ApiResponse = {
  answer: string;
  source: Source;
  matchedFaq: string | null;
  waitSeconds?: number;
};

export default function CivicChat() {
  const [input, setInput] = useState("");
  const [language, setLanguage] = useState<string>("English");
  const [mode, setMode] = useState<string>("general");
  const [messages, setMessages] = useState<Entry[]>([]);
  const [loading, setLoading] = useState(false);
  const [upgradingId, setUpgradingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Global AI cooldown: `cooldownUntil` is the epoch-ms target; `cooldownSeconds`
  // is the live remaining count that ticks down every second.
  const [cooldownUntil, setCooldownUntil] = useState(0);
  const [cooldownSeconds, setCooldownSeconds] = useState(0);

  useEffect(() => {
    if (cooldownUntil <= 0) {
      setCooldownSeconds(0);
      return;
    }
    const tick = () => {
      const remaining = Math.max(
        0,
        Math.ceil((cooldownUntil - Date.now()) / 1000),
      );
      setCooldownSeconds(remaining);
      if (remaining <= 0) setCooldownUntil(0);
    };
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [cooldownUntil]);

  const idRef = useRef(0);
  const nextId = () => {
    idRef.current += 1;
    return `m-${idRef.current}`;
  };

  const ask = useCallback(
    async (question: string, forceAI: boolean) => {
      const q = question.trim();
      if (!q || loading) return;

      setError(null);
      setLoading(true);

      // A normal ask adds a user bubble; an AI upgrade re-uses the same question.
      if (!forceAI) {
        const userMsg: Entry = { id: nextId(), role: "user", content: q };
        setMessages((prev) => [...prev, userMsg]);
        setInput("");
      }

      try {
        const res = await fetch("/api/ai", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: q, language, mode, forceAI }),
        });

        const data = (await res.json()) as Partial<ApiResponse>;
        if (!res.ok || typeof data.answer !== "string") {
          throw new Error("Bad response");
        }

        // Start/refresh the global cooldown countdown when the quota guard asks us to.
        if (
          data.source === "cooldown" &&
          typeof data.waitSeconds === "number" &&
          data.waitSeconds > 0
        ) {
          setCooldownUntil(Date.now() + data.waitSeconds * 1000);
        }

        const assistantMsg: Entry = {
          id: nextId(),
          role: "assistant",
          content: data.answer,
          source: data.source,
          matchedFaq: data.matchedFaq ?? null,
          question: q,
        };
        setMessages((prev) => [...prev, assistantMsg]);
      } catch {
        setError(
          "Sorry, Smart Bharat could not respond just now. Please try again in a moment.",
        );
      } finally {
        setLoading(false);
        setUpgradingId(null);
      }
    },
    [language, mode, loading],
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    ask(input, false);
  };

  const handleSuggestion = (question: string) => {
    setInput(question);
    ask(question, false);
  };

  const handleUseAI = (msgId: string, question: string) => {
    setUpgradingId(msgId);
    ask(question, true);
  };

  const hasMessages = messages.length > 0;

  return (
    <section id="ask-ai" className="bg-soft-blue py-16 sm:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="text-sm font-semibold uppercase tracking-wide text-saffron-dark">
            Civic AI Assistant
          </span>
          <h2 className="mt-2 text-3xl font-bold text-navy sm:text-4xl">
            Ask Smart Bharat
          </h2>
          <p className="mt-3 text-slate-600">
            Simple guidance for government services, documents, complaints, and
            schemes.
          </p>
        </div>

        <div className="mt-8 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card">
          {/* Conversation area */}
          <div className="max-h-[28rem] space-y-4 overflow-y-auto p-5 sm:p-6">
            {!hasMessages ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-soft-blue/60 p-6 text-center text-sm text-slate-600">
                👋 Ask a question or tap a suggestion below to begin. Common
                questions are answered instantly — no AI quota used.
              </div>
            ) : (
              messages.map((message) => (
                <div key={message.id} className="space-y-2">
                  <ChatMessage
                    message={message}
                    onUseAI={
                      message.role === "assistant" && message.question
                        ? () => handleUseAI(message.id, message.question as string)
                        : undefined
                    }
                    isUpgrading={upgradingId === message.id}
                    cooldownSeconds={cooldownSeconds}
                  />
                  {message.role === "assistant" &&
                  message.source === "cooldown" ? (
                    <p className="pl-1 text-xs text-slate-500">
                      Smart Bharat is protecting the evaluation API quota.
                      {cooldownSeconds > 0
                        ? ` Try detailed AI again in ${cooldownSeconds} seconds.`
                        : " You can try a detailed AI answer again now."}
                    </p>
                  ) : message.role === "assistant" &&
                    message.source &&
                    OTHER_SAFE_MODE_SOURCES.includes(message.source) ? (
                    <p className="pl-1 text-xs text-slate-500">
                      To protect the evaluation API quota, Smart Bharat is using
                      safe guidance mode.
                    </p>
                  ) : null}
                </div>
              ))
            )}

            {loading ? (
              <div className="flex items-center gap-2 pl-1 text-sm text-slate-500">
                <span className="flex gap-1" aria-hidden>
                  <span className="h-2 w-2 animate-bounce rounded-full bg-saffron [animation-delay:-0.3s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-saffron [animation-delay:-0.15s]" />
                  <span className="h-2 w-2 animate-bounce rounded-full bg-saffron" />
                </span>
                Smart Bharat is thinking…
              </div>
            ) : null}

            {error ? (
              <div className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            ) : null}
          </div>

          {/* Live cooldown banner (AI detailed answers only; FAQ/cache still work) */}
          {cooldownSeconds > 0 ? (
            <div className="border-t border-slate-200 bg-amber-50 px-5 py-3 text-xs font-medium text-amber-800 sm:px-6">
              ⏳ Smart Bharat is protecting the evaluation API quota. Try detailed
              AI again in {cooldownSeconds} seconds. FAQ and saved answers still
              work instantly.
            </div>
          ) : null}

          {/* Composer */}
          <form
            onSubmit={handleSubmit}
            className="border-t border-slate-200 bg-white p-5 sm:p-6"
          >
            <label
              htmlFor="civic-input"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Your question <span className="text-red-500">*</span>
            </label>
            <textarea
              id="civic-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              maxLength={MAX_LENGTH}
              rows={3}
              required
              aria-required="true"
              placeholder="e.g. How do I get a birth certificate?"
              className="w-full resize-none rounded-xl border border-slate-300 p-3 text-sm text-navy outline-none transition-colors placeholder:text-slate-400 focus:border-saffron focus:ring-2 focus:ring-saffron/30"
            />

            <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <VoiceInputButton
                  onTranscript={(text) =>
                    setInput((prev) =>
                      prev.trim().length > 0 ? `${prev} ${text}` : text,
                    )
                  }
                  disabled={loading}
                />
                <span className="text-xs text-slate-500">
                  You can type or speak your civic question.
                </span>
              </div>
              <span className="text-xs text-slate-400">
                {input.length}/{MAX_LENGTH}
              </span>
            </div>

            <div className="mt-3 flex flex-col gap-3 sm:flex-row sm:items-end">
              <div className="flex-1">
                <label
                  htmlFor="civic-language"
                  className="mb-1 block text-xs font-medium text-slate-600"
                >
                  Language
                </label>
                <select
                  id="civic-language"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-navy outline-none focus:border-saffron focus:ring-2 focus:ring-saffron/30"
                >
                  {LANGUAGES.map((lang) => (
                    <option key={lang} value={lang}>
                      {lang}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex-1">
                <label
                  htmlFor="civic-mode"
                  className="mb-1 block text-xs font-medium text-slate-600"
                >
                  Help type
                </label>
                <select
                  id="civic-mode"
                  value={mode}
                  onChange={(e) => setMode(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-navy outline-none focus:border-saffron focus:ring-2 focus:ring-saffron/30"
                >
                  {MODES.map((m) => (
                    <option key={m.value} value={m.value}>
                      {m.label}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                disabled={loading || input.trim().length === 0}
                className="rounded-xl bg-saffron px-6 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-saffron-dark hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loading ? "Asking…" : "Ask Smart Bharat"}
              </button>
            </div>
          </form>
        </div>

        {/* Suggestions */}
        <div className="mt-6">
          <FAQSuggestions onSelect={handleSuggestion} disabled={loading} />
        </div>
      </div>
    </section>
  );
}
