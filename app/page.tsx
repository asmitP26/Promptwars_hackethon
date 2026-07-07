import Hero from "@/components/Hero";
import FeatureCard from "@/components/FeatureCard";
import QuickActions from "@/components/QuickActions";
import CivicChat from "@/components/CivicChat";
import ReportIssue from "@/components/ReportIssue";
import ComplaintTracker from "@/components/ComplaintTracker";
import SchemeFinder from "@/components/SchemeFinder";
import AccessibilityBar from "@/components/AccessibilityBar";
import DocumentChecker from "@/components/DocumentChecker";
import ImpactSection from "@/components/ImpactSection";
import { FEATURES } from "@/lib/constants";

const ACTION_CARDS = [
  {
    id: "report-issue",
    icon: "📢",
    title: "Report an Issue",
    description:
      "Raise potholes, streetlights, garbage, and water problems in your locality.",
  },
  {
    id: "track-complaints",
    icon: "📍",
    title: "Track Complaints",
    description:
      "Check the live status of every complaint you have submitted so far.",
  },
  {
    id: "find-schemes",
    icon: "🎯",
    title: "Find Schemes",
    description:
      "See central and state schemes matched to your profile and eligibility.",
  },
];

export default function Home() {
  return (
    <>
      <Hero />

      {/* Accessibility + multilingual highlights */}
      <AccessibilityBar />

      {/* Feature grid */}
      <section id="features" className="bg-soft-blue py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-sm font-semibold uppercase tracking-wide text-india-green">
              What you can do
            </span>
            <h2 className="mt-2 text-3xl font-bold text-navy sm:text-4xl">
              Everything a citizen needs, in one place
            </h2>
            <p className="mt-3 text-slate-600">
              Smart Bharat brings government services, public issue reporting,
              and personalized guidance together with the help of AI.
            </p>
          </div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feature) => (
              <FeatureCard key={feature.title} {...feature} />
            ))}
          </div>
        </div>
      </section>

      {/* Quick citizen questions */}
      <QuickActions />

      {/* Interactive AI chat */}
      <CivicChat />

      {/* Report a public issue */}
      <ReportIssue />

      {/* Track complaints */}
      <ComplaintTracker />

      {/* Find government schemes */}
      <SchemeFinder />

      {/* Document readiness checker */}
      <DocumentChecker />

      {/* Impact / why it matters */}
      <ImpactSection />

      {/* Closing action band */}
      <section className="bg-navy py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-bold text-white sm:text-4xl">
              Ready when you are
            </h2>
            <p className="mt-3 text-slate-300">
              Pick an action to get going — everything works right from your
              browser, in your language.
            </p>
          </div>

          <div className="mt-10 grid gap-4 sm:grid-cols-3">
            {ACTION_CARDS.map((card) => {
              const isLive =
                card.id === "report-issue" ||
                card.id === "track-complaints" ||
                card.id === "find-schemes";
              const cardClass =
                "flex flex-col rounded-2xl border border-white/10 bg-white/5 p-6 transition-colors hover:border-saffron/60";
              const inner = (
                <>
                  <span className="text-3xl" aria-hidden="true">
                    {card.icon}
                  </span>
                  <h3 className="mt-4 text-lg font-semibold text-white">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {card.description}
                  </p>
                  <span className="mt-4 inline-flex w-fit items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-slate-200">
                    <span
                      className={`h-1.5 w-1.5 rounded-full ${
                        isLive ? "bg-india-green" : "bg-saffron"
                      }`}
                    />
                    {isLive ? "Available now" : "Coming soon"}
                  </span>
                </>
              );

              return isLive ? (
                <a key={card.id} href={`#${card.id}`} className={cardClass}>
                  {inner}
                </a>
              ) : (
                <div key={card.id} id={card.id} className={cardClass}>
                  {inner}
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
