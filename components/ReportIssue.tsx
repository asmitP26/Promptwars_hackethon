"use client";

import { useState } from "react";
import ComplaintSuccessCard from "./ComplaintSuccessCard";
import PriorityBadge from "./PriorityBadge";
import {
  createLocalComplaintDraft,
  generateComplaintId,
  inferDepartment,
  inferPriority,
  saveComplaint,
  type Complaint,
} from "@/lib/complaints";
import {
  getCitySuggestions,
  getStateSuggestions,
  isValidPincode,
} from "@/lib/locations";

const CATEGORIES = [
  "Broken Streetlight",
  "Garbage Collection",
  "Water Supply",
  "Road Damage",
  "Drainage/Sewage",
  "Electricity",
  "Public Transport",
  "Noise Complaint",
  "Safety Concern",
  "Other",
] as const;

const URGENCIES = ["Low", "Medium", "High", "Emergency"] as const;

const EXAMPLES = [
  "Garbage not collected for 3 days",
  "Streetlight not working near school",
  "Water leakage on main road",
  "Large pothole causing traffic",
];

const STATS = [
  { icon: "🤖", title: "AI Drafting", desc: "Turns your notes into a clear complaint" },
  { icon: "🏛️", title: "Department Suggestion", desc: "Points you to the right authority" },
  { icon: "🎯", title: "Priority Detection", desc: "Flags urgency automatically" },
  { icon: "📍", title: "Local Tracking", desc: "Saves a Complaint ID on your device" },
];

const MAX_DESCRIPTION = 800;

/** Sources that indicate a real, tailored AI answer we can show as the draft. */
const AI_SOURCES = new Set(["gemini", "azure", "cache"]);

const LOCATION_SUGGESTIONS = [...getCitySuggestions(), ...getStateSuggestions()];

function buildComplaintPrompt(
  category: string,
  location: string,
  pincode: string,
  description: string,
  urgency: string,
  name: string,
): string {
  return [
    "Draft a civic complaint for the following public issue.",
    "",
    `Category: ${category}`,
    `Location: ${location}`,
    `Pincode: ${pincode}`,
    `Urgency: ${urgency}`,
    `Reported by: ${name.trim() || "Anonymous citizen"}`,
    `Details: ${description}`,
    "",
    "Please provide, using these numbered sections:",
    "1. A professional complaint title",
    "2. A clear, polite complaint description",
    "3. Suggested department/authority",
    "4. Priority level (Low, Medium, High, or Critical)",
    "5. Why this priority",
    "6. Recommended citizen action",
    "7. Simple next steps",
  ].join("\n");
}

export default function ReportIssue() {
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [location, setLocation] = useState("");
  const [pincode, setPincode] = useState("");
  const [pinNote, setPinNote] = useState<string | null>(null);
  const [description, setDescription] = useState("");
  const [urgency, setUrgency] = useState<string>("Medium");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");

  const [draft, setDraft] = useState<string | null>(null);
  const [draftSource, setDraftSource] = useState<string | null>(null);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState<Complaint | null>(null);

  const phoneValid = phone.trim() === "" || /^[6-9][0-9]{9}$/.test(phone.trim());
  const canProceed =
    location.trim().length > 0 &&
    description.trim().length > 0 &&
    isValidPincode(pincode) &&
    phoneValid;
  const usedFallbackDraft = draftSource !== null && !AI_SOURCES.has(draftSource);

  // Live preview of the auto-detected priority so citizens see it before submit.
  const previewPriority = inferPriority(category, urgency, description);

  /** Collect inline validation messages for required fields. */
  const validate = (): Record<string, string> => {
    const errs: Record<string, string> = {};
    if (location.trim().length === 0) errs.location = "Location is required.";
    if (!isValidPincode(pincode))
      errs.pincode = "Enter a valid 6-digit pincode.";
    if (description.trim().length === 0)
      errs.description = "Description is required.";
    if (!phoneValid) errs.phone = "Enter a valid 10-digit mobile number.";
    return errs;
  };

  const draftInput = () => ({
    category,
    location,
    description,
    urgency,
    citizenName: name,
  });

  const handleExample = (example: string) => {
    setDescription(example);
    setError(null);
    setFieldErrors((prev) => ({ ...prev, description: "" }));
  };

  /** Optional, fail-silent pincode lookup to hint the city/state. */
  const handlePincodeLookup = async () => {
    if (!isValidPincode(pincode)) return;
    try {
      const res = await fetch(`/api/pincode?pincode=${pincode}`);
      const data = (await res.json()) as {
        found?: boolean;
        district?: string;
        state?: string;
      };
      if (data.found && (data.district || data.state)) {
        const place = [data.district, data.state].filter(Boolean).join(", ");
        setPinNote(`Pincode area: ${place}`);
        if (location.trim().length === 0 && place) setLocation(place);
      } else {
        setPinNote(null);
      }
    } catch {
      // Lookup is optional — ignore failures (e.g. network/proxy blocks).
      setPinNote(null);
    }
  };

  const handleGenerate = async () => {
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      setError("Please fill the required fields marked with *.");
      return;
    }
    setError(null);
    setFieldErrors({});
    setGenerating(true);

    const prompt = buildComplaintPrompt(
      category,
      location.trim(),
      pincode.trim(),
      description.trim(),
      urgency,
      name,
    );

    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: prompt,
          language: "English",
          mode: "complaint",
          forceAI: true,
        }),
      });
      const data = (await res.json()) as {
        answer?: string;
        source?: string;
      };

      if (
        res.ok &&
        data.source &&
        AI_SOURCES.has(data.source) &&
        typeof data.answer === "string" &&
        data.answer.trim().length > 0
      ) {
        setDraft(data.answer.trim());
        setDraftSource(data.source);
      } else {
        // Cooldown / rate-limit / daily-limit / fallback / error: use a local
        // draft that is tailored to this specific complaint.
        setDraft(createLocalComplaintDraft(draftInput()));
        setDraftSource(data.source ?? "fallback");
      }
    } catch {
      // Never fail the UI if the AI is unavailable — always give a draft.
      setDraft(createLocalComplaintDraft(draftInput()));
      setDraftSource("fallback");
    } finally {
      setGenerating(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      setError("Please fill the required fields marked with *.");
      return;
    }
    setError(null);
    setFieldErrors({});

    const finalDraft = draft ?? createLocalComplaintDraft(draftInput());
    const finalSource = draft ? draftSource ?? "local" : "local";
    const priority = inferPriority(category, urgency, description);
    const createdAt = new Date().toISOString();

    const complaint: Complaint = {
      id: generateComplaintId(),
      category,
      location: location.trim(),
      pincode: pincode.trim(),
      description: description.trim(),
      urgency,
      citizenName: name.trim() || undefined,
      citizenPhone: phone.trim() || undefined,
      title: `${category} at ${location.trim()}`,
      department: inferDepartment(category),
      priority,
      aiDraft: finalDraft,
      source: finalSource,
      status: "Submitted",
      createdAt,
      timeline: [
        {
          status: "Submitted",
          date: createdAt,
          note: "Complaint recorded on your device.",
        },
      ],
    };

    saveComplaint(complaint);
    setSubmitted(complaint);
  };

  const handleReset = () => {
    setCategory(CATEGORIES[0]);
    setLocation("");
    setPincode("");
    setPinNote(null);
    setDescription("");
    setUrgency("Medium");
    setName("");
    setPhone("");
    setDraft(null);
    setDraftSource(null);
    setError(null);
    setFieldErrors({});
    setSubmitted(null);
  };

  const inputClass =
    "w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-navy outline-none transition-colors placeholder:text-slate-400 focus:border-saffron focus:ring-2 focus:ring-saffron/30";

  return (
    <section id="report-issue" className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="text-sm font-semibold uppercase tracking-wide text-india-green">
            Civic Action
          </span>
          <h2 className="mt-2 text-3xl font-bold text-navy sm:text-4xl">
            Report a Public Issue
          </h2>
          <p className="mt-3 text-slate-600">
            Describe a local civic issue and Smart Bharat will help create a
            clear complaint draft.
          </p>
        </div>

        {/* Stats cards */}
        <div className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
          {STATS.map((stat) => (
            <div
              key={stat.title}
              className="rounded-2xl border border-slate-200 bg-soft-blue p-4"
            >
              <span className="text-2xl" aria-hidden>
                {stat.icon}
              </span>
              <p className="mt-2 text-sm font-semibold text-navy">
                {stat.title}
              </p>
              <p className="mt-1 text-xs text-slate-600">{stat.desc}</p>
            </div>
          ))}
        </div>

        <div className="mt-8">
          {submitted ? (
            <ComplaintSuccessCard complaint={submitted} onReset={handleReset} />
          ) : (
            <form
              onSubmit={handleSubmit}
              className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card sm:p-8"
            >
              <p className="mb-4 text-xs text-slate-500">
                <span className="text-red-500">*</span> Required field
              </p>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="issue-category"
                    className="mb-1 block text-sm font-medium text-slate-700"
                  >
                    Issue Category <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="issue-category"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    aria-required="true"
                    className={inputClass}
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="issue-urgency"
                    className="mb-1 block text-sm font-medium text-slate-700"
                  >
                    Urgency <span className="text-red-500">*</span>
                  </label>
                  <select
                    id="issue-urgency"
                    value={urgency}
                    onChange={(e) => setUrgency(e.target.value)}
                    aria-required="true"
                    className={inputClass}
                  >
                    {URGENCIES.map((u) => (
                      <option key={u} value={u}>
                        {u}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="issue-location"
                    className="mb-1 block text-sm font-medium text-slate-700"
                  >
                    Location <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="issue-location"
                    type="text"
                    list="location-suggestions"
                    value={location}
                    onChange={(e) => {
                      setLocation(e.target.value);
                      setFieldErrors((p) => ({ ...p, location: "" }));
                    }}
                    placeholder="Area, street, landmark, city"
                    aria-required="true"
                    className={inputClass}
                  />
                  <datalist id="location-suggestions">
                    {LOCATION_SUGGESTIONS.map((place) => (
                      <option key={place} value={place} />
                    ))}
                  </datalist>
                  {fieldErrors.location ? (
                    <p className="mt-1 text-xs text-red-600">
                      {fieldErrors.location}
                    </p>
                  ) : null}
                </div>

                <div>
                  <label
                    htmlFor="issue-pincode"
                    className="mb-1 block text-sm font-medium text-slate-700"
                  >
                    Pincode <span className="text-red-500">*</span>
                  </label>
                  <input
                    id="issue-pincode"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={pincode}
                    onChange={(e) => {
                      const digits = e.target.value.replace(/[^0-9]/g, "");
                      setPincode(digits);
                      setFieldErrors((p) => ({ ...p, pincode: "" }));
                      setPinNote(null);
                    }}
                    onBlur={handlePincodeLookup}
                    placeholder="6-digit pincode, e.g. 560001"
                    aria-required="true"
                    className={inputClass}
                  />
                  {fieldErrors.pincode ? (
                    <p className="mt-1 text-xs text-red-600">
                      {fieldErrors.pincode}
                    </p>
                  ) : pinNote ? (
                    <p className="mt-1 text-xs text-india-green">{pinNote}</p>
                  ) : null}
                </div>
              </div>

              <div className="mt-5">
                <label
                  htmlFor="issue-description"
                  className="mb-1 block text-sm font-medium text-slate-700"
                >
                  Description <span className="text-red-500">*</span>
                </label>
                <textarea
                  id="issue-description"
                  value={description}
                  onChange={(e) => {
                    setDescription(e.target.value);
                    setFieldErrors((p) => ({ ...p, description: "" }));
                  }}
                  maxLength={MAX_DESCRIPTION}
                  rows={4}
                  placeholder="Explain the issue in simple words…"
                  aria-required="true"
                  className={`${inputClass} resize-none`}
                />
                <div className="mt-1 flex justify-between">
                  {fieldErrors.description ? (
                    <span className="text-xs text-red-600">
                      {fieldErrors.description}
                    </span>
                  ) : (
                    <span />
                  )}
                  <span className="text-xs text-slate-400">
                    {description.length}/{MAX_DESCRIPTION}
                  </span>
                </div>

                <div className="mt-2 flex flex-wrap gap-2">
                  {EXAMPLES.map((example) => (
                    <button
                      key={example}
                      type="button"
                      onClick={() => handleExample(example)}
                      className="rounded-full border border-slate-200 bg-soft-blue px-3 py-1.5 text-xs font-medium text-navy transition-colors hover:border-saffron hover:bg-saffron/10"
                    >
                      {example}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-5 grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="issue-name"
                    className="mb-1 block text-sm font-medium text-slate-700"
                  >
                    Your name (optional)
                  </label>
                  <input
                    id="issue-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name (optional)"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label
                    htmlFor="issue-phone"
                    className="mb-1 block text-sm font-medium text-slate-700"
                  >
                    Phone (optional)
                  </label>
                  <input
                    id="issue-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      setFieldErrors((p) => ({ ...p, phone: "" }));
                    }}
                    placeholder="Phone number (optional, not shared publicly)"
                    className={inputClass}
                  />
                  {fieldErrors.phone ? (
                    <p className="mt-1 text-xs text-red-600">
                      {fieldErrors.phone}
                    </p>
                  ) : null}
                </div>
              </div>

              {/* Auto-detected priority preview */}
              <div className="mt-5 flex flex-wrap items-center gap-2 text-sm text-slate-600">
                <span>Detected priority:</span>
                <PriorityBadge priority={previewPriority} />
                <span className="text-slate-400">
                  · {inferDepartment(category)}
                </span>
              </div>

              {error ? (
                <p className="mt-4 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </p>
              ) : null}

              {/* Generated draft preview */}
              {draft ? (
                <div className="mt-5">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <p className="text-sm font-semibold text-navy">
                      Complaint draft
                    </p>
                    <span className="text-xs font-medium text-slate-500">
                      {usedFallbackDraft
                        ? "Smart local draft (AI protecting quota)"
                        : "Drafted with AI"}
                    </span>
                  </div>
                  <div className="max-h-60 overflow-y-auto whitespace-pre-line rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
                    {draft}
                  </div>
                </div>
              ) : null}

              {/* Actions */}
              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={handleGenerate}
                  disabled={generating || !canProceed}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-navy bg-white px-5 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-navy hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {generating ? "Generating…" : "Generate Complaint Draft"}
                </button>
                <button
                  type="submit"
                  disabled={!canProceed}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-saffron px-6 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-saffron-dark hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Submit Complaint
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Emergency note */}
        <p className="mt-6 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-center text-xs text-amber-800">
          ⚠️ For emergencies, contact official emergency services immediately.
          Smart Bharat helps draft civic complaints but does not replace
          emergency helplines.
        </p>
      </div>
    </section>
  );
}
