import { FOOTER_COLUMNS, SITE } from "@/lib/constants";

/** Ashoka-chakra inspired mark (24 spokes) — inline SVG, no external image. */
function Chakra({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <circle
        cx="50"
        cy="50"
        r="44"
        fill="none"
        stroke="currentColor"
        strokeWidth="6"
      />
      <circle cx="50" cy="50" r="6" fill="currentColor" />
      {Array.from({ length: 24 }).map((_, i) => (
        <line
          key={i}
          x1="50"
          y1="50"
          x2="50"
          y2="10"
          stroke="currentColor"
          strokeWidth="2"
          transform={`rotate(${(i * 360) / 24} 50 50)`}
        />
      ))}
    </svg>
  );
}

export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer id="about" className="bg-navy text-slate-300">
      {/* Tricolor accent strip */}
      <div className="flex h-1.5" aria-hidden="true">
        <span className="h-full flex-1 bg-saffron" />
        <span className="h-full flex-1 bg-white" />
        <span className="h-full flex-1 bg-india-green" />
      </div>

      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          <div className="lg:col-span-1">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10">
                <Chakra className="h-6 w-6 text-saffron" />
              </span>
              <span className="flex flex-col leading-none">
                <span className="text-base font-bold text-white">
                  {SITE.name}
                </span>
                <span className="text-[11px] font-medium text-slate-400">
                  {SITE.subtitle}
                </span>
              </span>
            </div>
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-slate-400">
              {SITE.description}
            </p>
          </div>

          {FOOTER_COLUMNS.map((column) => (
            <div key={column.title}>
              <h3 className="text-sm font-semibold uppercase tracking-wide text-white">
                {column.title}
              </h3>
              <ul className="mt-4 space-y-3">
                {column.links.map((link) => (
                  <li key={`${column.title}-${link.label}`}>
                    <a
                      href={link.href}
                      className="text-sm text-slate-400 transition-colors hover:text-saffron"
                    >
                      {link.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 border-t border-white/10 pt-6">
          <div className="flex flex-col items-center justify-between gap-3 sm:flex-row">
            <p className="text-xs text-slate-400">
              © {year} {SITE.name} — {SITE.subtitle}
            </p>
            <p className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-saffron">
              Built for PromptWars 2026
            </p>
          </div>
          <p className="mt-4 text-center text-xs text-slate-400">
            API-safe, Vercel-ready, citizen-first design
            &nbsp;&nbsp;•&nbsp;&nbsp;🌐 Multilingual&nbsp;&nbsp;•&nbsp;&nbsp;♿
            Accessible&nbsp;&nbsp;•&nbsp;&nbsp;🇮🇳 Made for Digital India
          </p>
        </div>
      </div>
    </footer>
  );
}
