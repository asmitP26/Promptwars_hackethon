import type { ReadinessResult } from "@/lib/documents";

type Props = {
  result: ReadinessResult;
  whereToApply: string;
  citizenTip: string;
};

function scoreStyles(score: number): {
  bar: string;
  banner: string;
  text: string;
} {
  if (score >= 80) {
    return {
      bar: "bg-india-green",
      banner: "border-india-green/30 bg-india-green/10",
      text: "text-india-green",
    };
  }
  if (score >= 40) {
    return {
      bar: "bg-amber-500",
      banner: "border-amber-200 bg-amber-50",
      text: "text-amber-700",
    };
  }
  return {
    bar: "bg-red-500",
    banner: "border-red-200 bg-red-50",
    text: "text-red-700",
  };
}

export default function DocumentChecklistCard({
  result,
  whereToApply,
  citizenTip,
}: Props) {
  const styles = scoreStyles(result.readinessScore);

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card">
      <div className="border-b border-slate-200 bg-soft-blue px-6 py-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-lg font-bold text-navy">{result.service}</h3>
          <span className={`text-2xl font-extrabold ${styles.text}`}>
            {result.readinessScore}%
          </span>
        </div>

        {/* Progress bar */}
        <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-white">
          <div
            className={`h-full rounded-full transition-all duration-500 ${styles.bar}`}
            style={{ width: `${result.readinessScore}%` }}
            role="progressbar"
            aria-valuenow={result.readinessScore}
            aria-valuemin={0}
            aria-valuemax={100}
          />
        </div>

        <p className={`mt-3 rounded-xl border px-4 py-2 text-sm font-semibold ${styles.banner} ${styles.text}`}>
          {result.summary}
        </p>
      </div>

      <div className="space-y-5 p-6">
        {result.readyDocuments.length > 0 ? (
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Ready documents
            </p>
            <ul className="mt-2 space-y-1.5">
              {result.readyDocuments.map((doc) => (
                <li key={doc} className="flex items-center gap-2 text-sm text-slate-700">
                  <span className="text-india-green" aria-hidden>✓</span>
                  {doc}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {result.missingDocuments.length > 0 ? (
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Missing documents
            </p>
            <ul className="mt-2 space-y-1.5">
              {result.missingDocuments.map((doc) => (
                <li key={doc} className="flex items-center gap-2 text-sm text-slate-700">
                  <span className="text-red-500" aria-hidden>⚠️</span>
                  {doc}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        {result.optionalDocuments.length > 0 ? (
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Optional / helpful documents
            </p>
            <ul className="mt-2 space-y-1.5">
              {result.optionalDocuments.map((doc) => (
                <li key={doc} className="flex items-center gap-2 text-sm text-slate-600">
                  <span className="text-slate-400" aria-hidden>○</span>
                  {doc}
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <div className="border-t border-slate-100 pt-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            Where to apply
          </p>
          <p className="mt-1 text-sm text-slate-700">{whereToApply}</p>
        </div>

        <p className="rounded-xl bg-saffron/10 px-3 py-2 text-xs text-saffron-dark">
          💡 {citizenTip}
        </p>

        <p className="text-xs text-slate-500">
          Document requirements may vary by state, city, and official
          department. Please verify with the official portal or local office.
        </p>
      </div>
    </div>
  );
}
