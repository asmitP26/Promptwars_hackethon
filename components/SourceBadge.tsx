export type Source =
  | "gemini"
  | "azure"
  | "faq"
  | "cache"
  | "fallback"
  | "rate-limit"
  | "daily-limit"
  | "cooldown";

type BadgeStyle = {
  label: string;
  className: string;
  dot: string;
};

const CONFIG: Record<Source, BadgeStyle> = {
  gemini: {
    label: "Gemini AI",
    className: "bg-navy/10 text-navy",
    dot: "bg-navy",
  },
  azure: {
    label: "Azure AI",
    className: "bg-sky-100 text-sky-700",
    dot: "bg-sky-600",
  },
  faq: {
    label: "FAQ Answer",
    className: "bg-india-green/10 text-india-green",
    dot: "bg-india-green",
  },
  cache: {
    label: "Cached Answer",
    className: "bg-sky-100 text-sky-700",
    dot: "bg-sky-500",
  },
  fallback: {
    label: "Safe Fallback",
    className: "bg-saffron/15 text-saffron-dark",
    dot: "bg-saffron",
  },
  "rate-limit": {
    label: "Rate Limited",
    className: "bg-amber-100 text-amber-700",
    dot: "bg-amber-500",
  },
  "daily-limit": {
    label: "Daily Limit Safe Mode",
    className: "bg-purple-100 text-purple-700",
    dot: "bg-purple-500",
  },
  cooldown: {
    label: "Cooldown Safe Mode",
    className: "bg-slate-200 text-slate-700",
    dot: "bg-slate-500",
  },
};

export default function SourceBadge({ source }: { source: Source }) {
  const style = CONFIG[source] ?? CONFIG.fallback;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${style.className}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} aria-hidden />
      {style.label}
    </span>
  );
}
