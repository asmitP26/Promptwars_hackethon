import SourceBadge, { type Source } from "./SourceBadge";

export type ChatMessageData = {
  id: string;
  role: "user" | "assistant";
  content: string;
  source?: Source;
  matchedFaq?: string | null;
};

type Props = {
  message: ChatMessageData;
  /** Provided for assistant FAQ answers to allow upgrading to a full AI answer. */
  onUseAI?: () => void;
  isUpgrading?: boolean;
  /** When > 0, the AI upgrade button is disabled and shows a countdown. */
  cooldownSeconds?: number;
};

export default function ChatMessage({
  message,
  onUseAI,
  isUpgrading,
  cooldownSeconds = 0,
}: Props) {
  if (message.role === "user") {
    return (
      <div className="flex justify-end">
        <div className="max-w-[85%] whitespace-pre-line rounded-2xl rounded-br-sm bg-navy px-4 py-2.5 text-sm leading-relaxed text-white shadow-sm">
          {message.content}
        </div>
      </div>
    );
  }

  const showUseAI = message.source === "faq" && typeof onUseAI === "function";
  const cooling = cooldownSeconds > 0;

  return (
    <div className="flex justify-start">
      <div className="w-full max-w-[92%] rounded-2xl rounded-bl-sm border border-slate-200 bg-white p-4 shadow-card">
        <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
          <span className="flex items-center gap-2 text-sm font-semibold text-navy">
            <span aria-hidden>🤖</span> Smart Bharat
          </span>
          {message.source ? <SourceBadge source={message.source} /> : null}
        </div>

        {message.matchedFaq ? (
          <p className="mb-2 text-xs font-medium text-slate-500">
            Topic: {message.matchedFaq}
          </p>
        ) : null}

        <div className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
          {message.content}
        </div>

        {showUseAI ? (
          <button
            type="button"
            onClick={onUseAI}
            disabled={isUpgrading || cooling}
            className="mt-4 inline-flex items-center gap-2 rounded-lg border border-saffron bg-saffron/10 px-3 py-2 text-xs font-semibold text-saffron-dark transition-colors hover:bg-saffron hover:text-navy disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isUpgrading
              ? "Getting AI answer…"
              : cooling
                ? `AI available in ${cooldownSeconds}s`
                : "Use AI for detailed answer"}
          </button>
        ) : null}
      </div>
    </div>
  );
}
