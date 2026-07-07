import { HERO_CTAS, SITE, type ButtonVariant } from "@/lib/constants";

const BASE_BUTTON =
  "inline-flex w-full items-center justify-center gap-2 rounded-xl px-6 py-3 text-base font-semibold transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-saffron focus-visible:ring-offset-2 focus-visible:ring-offset-navy sm:w-auto";

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-saffron text-navy hover:bg-saffron-dark hover:text-white",
  secondary: "bg-india-green text-white hover:bg-india-green-dark",
  ghost:
    "bg-white/5 text-white ring-1 ring-inset ring-white/30 hover:bg-white/10",
};

export default function Hero() {
  return (
    <section id="home" className="relative overflow-hidden bg-navy">
      {/* Tricolor accent strip */}
      <div className="absolute inset-x-0 top-0 flex h-1.5" aria-hidden="true">
        <span className="h-full flex-1 bg-saffron" />
        <span className="h-full flex-1 bg-white" />
        <span className="h-full flex-1 bg-india-green" />
      </div>

      <div className="absolute inset-0 bg-hero-radial" aria-hidden="true" />

      <div className="relative mx-auto max-w-7xl px-4 py-20 sm:px-6 sm:py-24 lg:px-8 lg:py-32">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 text-xs font-medium text-slate-200">
            <span className="h-2 w-2 rounded-full bg-india-green" />
            GenAI for Digital India
          </span>

          <h1 className="mt-6 text-5xl font-extrabold tracking-tight text-white sm:text-6xl lg:text-7xl">
            {SITE.name}
          </h1>

          <p className="mt-3 text-xl font-semibold text-saffron sm:text-2xl">
            {SITE.subtitle}
          </p>

          <p className="mx-auto mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            {SITE.tagline}
          </p>

          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row sm:flex-wrap">
            {HERO_CTAS.map((cta) => (
              <a
                key={cta.href}
                href={cta.href}
                className={`${BASE_BUTTON} ${VARIANTS[cta.variant]}`}
              >
                {cta.label}
              </a>
            ))}
          </div>

          <p className="mt-8 text-xs text-slate-400">
            No login needed to explore • Available in multiple Indian languages
          </p>
        </div>
      </div>
    </section>
  );
}
