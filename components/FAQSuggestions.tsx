"use client";

import { getPopularFaqs } from "@/lib/fallbackAnswers";

const SUGGESTIONS = getPopularFaqs();

type Props = {
  onSelect: (question: string) => void;
  disabled?: boolean;
};

export default function FAQSuggestions({ onSelect, disabled }: Props) {
  return (
    <div>
      <p className="mb-3 text-sm font-medium text-slate-600">
        Try a common question:
      </p>
      <div className="flex flex-wrap gap-2">
        {SUGGESTIONS.map((question) => (
          <button
            key={question}
            type="button"
            onClick={() => onSelect(question)}
            disabled={disabled}
            className="rounded-full border border-slate-200 bg-white px-3 py-1.5 text-left text-xs font-medium text-navy transition-colors hover:border-saffron hover:bg-saffron/10 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {question}
          </button>
        ))}
      </div>
    </div>
  );
}
