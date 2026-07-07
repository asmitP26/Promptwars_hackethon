import type { ComplaintStatus } from "@/lib/complaints";

const STYLES: Record<ComplaintStatus, string> = {
  Submitted: "bg-sky-100 text-sky-700",
  "Under Review": "bg-amber-100 text-amber-700",
  Forwarded: "bg-purple-100 text-purple-700",
  Resolved: "bg-india-green/10 text-india-green",
};

const DOTS: Record<ComplaintStatus, string> = {
  Submitted: "bg-sky-500",
  "Under Review": "bg-amber-500",
  Forwarded: "bg-purple-500",
  Resolved: "bg-india-green",
};

export default function StatusBadge({
  status,
}: {
  status: ComplaintStatus;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${STYLES[status]}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${DOTS[status]}`} aria-hidden />
      {status}
    </span>
  );
}
