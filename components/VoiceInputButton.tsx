"use client";

import { useEffect, useRef, useState } from "react";

/**
 * Minimal local typings for the Web Speech API (not in the DOM lib by default).
 * We only declare what we use to keep TypeScript happy without a dependency.
 */
type SpeechRecognitionResultLike = {
  0: { transcript: string };
};

type SpeechRecognitionEventLike = {
  results: ArrayLike<SpeechRecognitionResultLike>;
};

type SpeechRecognitionLike = {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  continuous: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
};

type SpeechRecognitionConstructor = new () => SpeechRecognitionLike;

function getRecognitionCtor(): SpeechRecognitionConstructor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: SpeechRecognitionConstructor;
    webkitSpeechRecognition?: SpeechRecognitionConstructor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

type Props = {
  onTranscript: (text: string) => void;
  disabled?: boolean;
  /** BCP-47 language tag for recognition (defaults to Indian English). */
  lang?: string;
};

export default function VoiceInputButton({
  onTranscript,
  disabled,
  lang = "en-IN",
}: Props) {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  // Detect support only on the client to stay SSR-safe.
  useEffect(() => {
    setSupported(getRecognitionCtor() !== null);
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const handleClick = () => {
    if (disabled) return;

    // Toggle off if already listening.
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }

    const Ctor = getRecognitionCtor();
    if (!Ctor) return;

    try {
      const recognition = new Ctor();
      recognition.lang = lang;
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.continuous = false;

      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript ?? "";
        if (transcript) onTranscript(transcript);
      };
      recognition.onerror = () => setListening(false);
      recognition.onend = () => setListening(false);

      recognitionRef.current = recognition;
      recognition.start();
      setListening(true);
    } catch {
      // Starting can throw if permission is denied or it is already running.
      setListening(false);
    }
  };

  const isDisabled = disabled || !supported;

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={isDisabled}
      aria-pressed={listening}
      title={
        supported
          ? "Speak your civic question"
          : "Voice input not supported in this browser"
      }
      className={`inline-flex items-center gap-2 rounded-xl border px-3 py-2 text-sm font-semibold transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
        listening
          ? "border-red-300 bg-red-50 text-red-600"
          : "border-slate-300 bg-white text-navy hover:border-saffron hover:bg-saffron/10"
      }`}
    >
      <span aria-hidden>{listening ? "🔴" : "🎤"}</span>
      {listening ? "Listening…" : "Speak"}
    </button>
  );
}
