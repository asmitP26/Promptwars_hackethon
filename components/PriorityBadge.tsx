import type { ComplaintPriority } from "@/lib/complaints";

const STYLES: Record<ComplaintPriority, string> = {
  Low: "bg-india-green/10 text-india-green",
  Medium: "bg-amber-100 text-amber-700",
  High: "bg-orange-100 text-orange-700",
  Critical: "bg-red-100 text-red-700",
};

const DOTS: Record<ComplaintPriority, string> = {
  Low: "bg-india-green",
  Medium: "bg-amber-500",
  High: "bg-orange-500",
  Critical: "bg-red-500",
};

export default function PriorityBadge({
  priority,
}: {
  priority: ComplaintPriority;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${STYLES[priority]}`}
    >
      <span
        className={`h-1.5 w-1.5 rounded-full ${DOTS[priority]}`}
        aria-hidden
      />
      {priority} Priority
    </span>
  );
}
