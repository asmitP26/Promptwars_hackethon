import type { Scheme } from "@/lib/schemes";

function Section({
  title,
  items,
}: {
  title: string;
  items: string[];
}) {
  if (!items || items.length === 0) return null;
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
        {title}
      </p>
      <ul className="mt-1 space-y-1">
        {items.map((item) => (
          <li
            key={item}
            className="flex gap-2 text-sm leading-relaxed text-slate-700"
          >
            <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-saffron" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default function SchemeCard({ scheme }: { scheme: Scheme }) {
  return (
    <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <h3 className="text-base font-semibold text-navy">{scheme.name}</h3>
        <span className="rounded-full bg-india-green/10 px-2.5 py-1 text-xs font-semibold text-india-green">
          {scheme.category}
        </span>
      </div>

      <p className="mt-2 text-sm leading-relaxed text-slate-600">
        {scheme.description}
      </p>

      <div className="mt-4 space-y-4">
        <Section title="Best for" items={scheme.bestFor} />
        <Section title="Possible benefits" items={scheme.possibleBenefits} />
        <Section title="Basic eligibility" items={scheme.basicEligibility} />
        <Section title="Required documents" items={scheme.documents} />
      </div>

      <div className="mt-4 border-t border-slate-100 pt-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
          Where to apply
        </p>
        <p className="mt-1 text-sm text-slate-700">{scheme.whereToApply}</p>
      </div>

      <p className="mt-3 rounded-xl bg-saffron/10 px-3 py-2 text-xs text-saffron-dark">
        💡 {scheme.citizenTip}
      </p>
    </article>
  );
}
