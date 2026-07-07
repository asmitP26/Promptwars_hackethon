import PriorityBadge from "./PriorityBadge";
import StatusBadge from "./StatusBadge";
import type { Complaint } from "@/lib/complaints";

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-IN", { dateStyle: "medium" });
}

type Props = {
  complaint: Complaint;
  onViewDetails: (id: string) => void;
};

export default function ComplaintCard({ complaint, onViewDetails }: Props) {
  return (
    <article className="flex flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-card transition-shadow hover:shadow-card-hover">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold tracking-wide text-navy">
          {complaint.id}
        </span>
        <StatusBadge status={complaint.status} />
      </div>

      <h3 className="mt-3 text-base font-semibold text-navy">
        {complaint.title}
      </h3>

      <dl className="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-600">
        <div>
          <dt className="text-slate-400">Category</dt>
          <dd className="font-medium text-navy">{complaint.category}</dd>
        </div>
        <div>
          <dt className="text-slate-400">Location</dt>
          <dd className="font-medium text-navy">{complaint.location}</dd>
        </div>
      </dl>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <PriorityBadge priority={complaint.priority} />
        <span className="text-xs text-slate-400">
          {formatDate(complaint.createdAt)}
        </span>
      </div>

      <button
        type="button"
        onClick={() => onViewDetails(complaint.id)}
        className="mt-4 inline-flex w-fit items-center gap-2 rounded-lg border border-navy bg-white px-4 py-2 text-xs font-semibold text-navy transition-colors hover:bg-navy hover:text-white"
      >
        View Details
      </button>
    </article>
  );
}
