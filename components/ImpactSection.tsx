const IMPACTS = [
  {
    icon: "⚡",
    title: "Faster Service Access",
    text: "Citizens get step-by-step guidance without searching through complex portals.",
  },
  {
    icon: "🔍",
    title: "Transparent Issue Reporting",
    text: "Every complaint gets a local tracking ID, priority, department suggestion, and timeline.",
  },
  {
    icon: "🎯",
    title: "Personalized Scheme Discovery",
    text: "Citizens can discover schemes based on age, income, occupation, area, and needs.",
  },
  {
    icon: "🌐",
    title: "Digital Inclusion",
    text: "Voice input, simple language, multilingual guidance, and fallback FAQs make the platform easier for everyone.",
  },
  {
    icon: "🛡️",
    title: "API-Safe AI",
    text: "FAQ-first, cache-first, cooldown, and fallback logic protect the AI quota during evaluation.",
  },
  {
    icon: "🚀",
    title: "No Heavy Infrastructure",
    text: "Vercel-ready architecture with localStorage demo mode keeps deployment fast and lightweight.",
  },
];

export default function ImpactSection() {
  return (
    <section id="impact" className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-semibold uppercase tracking-wide text-india-green">
            Impact
          </span>
          <h2 className="mt-2 text-3xl font-bold text-navy sm:text-4xl">
            Why Smart Bharat Matters
          </h2>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {IMPACTS.map((impact) => (
            <div
              key={impact.title}
              className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card transition-shadow hover:shadow-card-hover"
            >
              <span className="text-3xl" aria-hidden>
                {impact.icon}
              </span>
              <h3 className="mt-4 text-lg font-semibold text-navy">
                {impact.title}
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {impact.text}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
