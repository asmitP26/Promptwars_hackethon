import type { Feature } from "@/lib/constants";

/**
 * Static accent maps (full class names) so Tailwind's JIT keeps them.
 * Never build these class strings dynamically.
 */
const ACCENTS: Record<
  Feature["accent"],
  { iconBg: string; iconText: string; bar: string }
> = {
  saffron: {
    iconBg: "bg-saffron/10",
    iconText: "text-saffron-dark",
    bar: "bg-saffron",
  },
  green: {
    iconBg: "bg-india-green/10",
    iconText: "text-india-green",
    bar: "bg-india-green",
  },
  navy: {
    iconBg: "bg-navy/10",
    iconText: "text-navy",
    bar: "bg-navy",
  },
};

export default function FeatureCard({
  title,
  description,
  icon,
  accent,
}: Feature) {
  const styles = ACCENTS[accent];

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-slate-200/70 bg-white p-6 shadow-card transition-all duration-200 hover:-translate-y-1 hover:shadow-card-hover">
      <span
        className={`absolute left-0 top-6 h-10 w-1 rounded-r-full ${styles.bar}`}
        aria-hidden="true"
      />
      <div
        className={`mb-4 flex h-12 w-12 items-center justify-center rounded-xl text-2xl ${styles.iconBg} ${styles.iconText}`}
        aria-hidden="true"
      >
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-navy">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">
        {description}
      </p>
    </article>
  );
}
