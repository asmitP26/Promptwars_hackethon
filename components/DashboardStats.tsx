type Stats = {
  total: number;
  active: number;
  highPriority: number;
  resolved: number;
};

const CARDS: {
  key: keyof Stats;
  label: string;
  icon: string;
  accent: string;
}[] = [
  { key: "total", label: "Total Complaints", icon: "📋", accent: "text-navy" },
  {
    key: "active",
    label: "Active Complaints",
    icon: "⏳",
    accent: "text-amber-600",
  },
  {
    key: "highPriority",
    label: "High Priority",
    icon: "🔴",
    accent: "text-red-600",
  },
  {
    key: "resolved",
    label: "Resolved",
    icon: "✅",
    accent: "text-india-green",
  },
];

export default function DashboardStats({ stats }: { stats: Stats }) {
  return (
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {CARDS.map((card) => (
        <div
          key={card.key}
          className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card"
        >
          <div className="flex items-center justify-between">
            <span className="text-2xl" aria-hidden>
              {card.icon}
            </span>
            <span className={`text-3xl font-extrabold ${card.accent}`}>
              {stats[card.key]}
            </span>
          </div>
          <p className="mt-2 text-sm font-medium text-slate-600">
            {card.label}
          </p>
        </div>
      ))}
    </div>
  );
}
