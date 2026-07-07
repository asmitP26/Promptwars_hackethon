import type { CitizenProfile } from "@/lib/schemes";

function Item({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-medium text-slate-500">{label}</dt>
      <dd className="text-sm font-semibold text-navy">{value || "—"}</dd>
    </div>
  );
}

export default function EligibilitySummary({
  profile,
}: {
  profile: CitizenProfile;
}) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-soft-blue p-5">
      <p className="text-sm font-semibold text-navy">Your profile</p>
      <dl className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-3">
        <Item label="Age group" value={profile.ageGroup} />
        <Item label="State" value={profile.state} />
        <Item label="Area type" value={profile.areaType} />
        <Item label="Occupation" value={profile.occupation} />
        <Item label="Income range" value={profile.income} />
        <Item label="Category" value={profile.category} />
      </dl>

      <div className="mt-3">
        <p className="text-xs font-medium text-slate-500">Special conditions</p>
        {profile.conditions.length > 0 ? (
          <div className="mt-1 flex flex-wrap gap-1.5">
            {profile.conditions.map((condition) => (
              <span
                key={condition}
                className="rounded-full bg-white px-2.5 py-1 text-xs font-medium text-navy ring-1 ring-inset ring-slate-200"
              >
                {condition}
              </span>
            ))}
          </div>
        ) : (
          <p className="mt-1 text-sm font-semibold text-navy">None selected</p>
        )}
      </div>
    </div>
  );
}
