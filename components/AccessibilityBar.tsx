const HIGHLIGHTS = [
  { icon: "💬", label: "Simple language" },
  { icon: "🎤", label: "Voice input" },
  { icon: "🌐", label: "Multilingual guidance" },
  { icon: "📚", label: "FAQ fallback" },
  { icon: "📱", label: "Mobile friendly" },
];

const LANGUAGES = ["English", "Hindi", "Tamil", "Kannada", "Telugu", "Marathi"];

const BADGES = [
  "No login required",
  "Works with FAQ fallback",
  "Vercel ready",
  "Citizen-first design",
];

export default function AccessibilityBar() {
  return (
    <section className="border-b border-slate-200 bg-white py-6">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="text-center lg:text-left">
            <p className="text-sm font-semibold text-navy">
              Built for accessible civic support
            </p>
            <div className="mt-2 flex flex-wrap justify-center gap-2 lg:justify-start">
              {HIGHLIGHTS.map((item) => (
                <span
                  key={item.label}
                  className="inline-flex items-center gap-1.5 rounded-full bg-soft-blue px-3 py-1 text-xs font-medium text-navy"
                >
                  <span aria-hidden>{item.icon}</span>
                  {item.label}
                </span>
              ))}
            </div>
          </div>

          <div className="text-center lg:text-right">
            <p className="text-xs font-medium text-slate-500">
              Guidance available in
            </p>
            <div className="mt-2 flex flex-wrap justify-center gap-1.5 lg:justify-end">
              {LANGUAGES.map((lang) => (
                <span
                  key={lang}
                  className="rounded-full border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600"
                >
                  {lang}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap justify-center gap-2 border-t border-slate-100 pt-4">
          {BADGES.map((badge) => (
            <span
              key={badge}
              className="inline-flex items-center gap-1.5 rounded-full bg-india-green/10 px-3 py-1 text-xs font-semibold text-india-green"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-india-green" aria-hidden />
              {badge}
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
