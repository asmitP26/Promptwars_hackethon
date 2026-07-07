import type { Complaint } from "@/lib/complaints";

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function ComplaintTimeline({
  timeline,
}: {
  timeline: Complaint["timeline"];
}) {
  if (!timeline || timeline.length === 0) {
    return (
      <p className="text-sm text-slate-500">No timeline entries yet.</p>
    );
  }

  return (
    <ol className="relative space-y-6 border-l-2 border-slate-200 pl-6">
      {timeline.map((entry, index) => {
        const isLatest = index === timeline.length - 1;
        return (
          <li key={`${entry.status}-${entry.date}`} className="relative">
            <span
              className={`absolute -left-[31px] flex h-4 w-4 items-center justify-center rounded-full ring-4 ring-white ${
                isLatest ? "bg-saffron" : "bg-india-green"
              }`}
              aria-hidden
            />
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-semibold text-navy">{entry.status}</p>
              {isLatest ? (
                <span className="rounded-full bg-saffron/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-saffron-dark">
                  Latest
                </span>
              ) : null}
            </div>
            <p className="text-xs text-slate-400">{formatDate(entry.date)}</p>
            <p className="mt-1 text-sm text-slate-600">{entry.note}</p>
          </li>
        );
      })}
    </ol>
  );
}
