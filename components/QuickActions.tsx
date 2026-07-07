import { QUICK_ACTIONS } from "@/lib/constants";

export default function QuickActions() {
  return (
    <section id="quick-questions" className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-sm font-semibold uppercase tracking-wide text-saffron-dark">
            Popular Questions
          </span>
          <h2 className="mt-2 text-3xl font-bold text-navy sm:text-4xl">
            Start with a quick question
          </h2>
          <p className="mt-3 text-slate-600">
            Tap a common query to see how Smart Bharat guides you — no forms, no
            waiting in line.
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {QUICK_ACTIONS.map((action) => (
            <a
              key={action.question}
              href="#ask-ai"
              className="group flex h-full flex-col justify-between rounded-2xl border border-slate-200 bg-soft-blue p-5 transition-all duration-200 hover:-translate-y-1 hover:border-saffron hover:shadow-card"
            >
              <span className="text-2xl" aria-hidden="true">
                {action.icon}
              </span>
              <span className="mt-4 text-sm font-semibold text-navy">
                {action.question}
              </span>
              <span className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-saffron-dark">
                Ask now
                <svg
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
                  fill="none"
                  viewBox="0 0 24 24"
                  strokeWidth={2}
                  stroke="currentColor"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M13.5 4.5 21 12m0 0-7.5 7.5M21 12H3"
                  />
                </svg>
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
