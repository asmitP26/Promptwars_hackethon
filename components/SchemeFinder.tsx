"use client";

import { useState } from "react";
import EligibilitySummary from "./EligibilitySummary";
import SchemeCard from "./SchemeCard";
import SourceBadge, { type Source } from "./SourceBadge";
import {
  createSchemePrompt,
  getFallbackSchemes,
  type CitizenProfile,
  type Scheme,
} from "@/lib/schemes";
import { getStateSuggestions } from "@/lib/locations";

const STATE_SUGGESTIONS = getStateSuggestions();

const AGE_GROUPS = ["Below 18", "18–25", "26–40", "41–60", "Above 60"] as const;
const AREA_TYPES = ["Urban", "Rural", "Semi-Urban"] as const;
const OCCUPATIONS = [
  "Student",
  "Farmer",
  "Daily Wage Worker",
  "Salaried Employee",
  "Self Employed",
  "Entrepreneur",
  "Homemaker",
  "Unemployed",
  "Senior Citizen",
  "Other",
] as const;
const INCOMES = [
  "Below ₹1 lakh",
  "₹1 lakh – ₹3 lakh",
  "₹3 lakh – ₹6 lakh",
  "₹6 lakh – ₹10 lakh",
  "Above ₹10 lakh",
] as const;
const CATEGORIES = [
  "General",
  "SC/ST",
  "OBC",
  "Minority",
  "Economically Weaker Section",
  "Prefer not to say",
] as const;
const CONDITIONS = [
  "Person with disability",
  "Widow / Single parent",
  "Farmer family",
  "Student",
  "Senior citizen",
  "BPL / low-income household",
  "First-time home buyer",
  "Startup / small business owner",
] as const;

/** Sources whose AI answer we treat as a real, tailored recommendation. */
const AI_SOURCES = new Set<Source>(["gemini", "azure", "cache"]);
const SAFE_MODE_SOURCES = new Set<Source>([
  "cooldown",
  "daily-limit",
  "rate-limit",
]);

const DEFAULT_PROFILE: CitizenProfile = {
  ageGroup: "26–40",
  state: "",
  areaType: "Urban",
  occupation: "Student",
  income: "Below ₹1 lakh",
  category: "General",
  conditions: [],
};

type QuickProfile = { label: string; profile: Partial<CitizenProfile> };

const QUICK_PROFILES: QuickProfile[] = [
  {
    label: "Low-income student",
    profile: {
      ageGroup: "18–25",
      occupation: "Student",
      income: "Below ₹1 lakh",
      conditions: ["Student", "BPL / low-income household"],
    },
  },
  {
    label: "Rural farmer",
    profile: {
      ageGroup: "26–40",
      areaType: "Rural",
      occupation: "Farmer",
      income: "₹1 lakh – ₹3 lakh",
      conditions: ["Farmer family", "BPL / low-income household"],
    },
  },
  {
    label: "Senior citizen",
    profile: {
      ageGroup: "Above 60",
      occupation: "Senior Citizen",
      income: "Below ₹1 lakh",
      conditions: ["Senior citizen"],
    },
  },
  {
    label: "Small business owner",
    profile: {
      ageGroup: "26–40",
      occupation: "Self Employed",
      income: "₹3 lakh – ₹6 lakh",
      conditions: ["Startup / small business owner"],
    },
  },
  {
    label: "First-time home buyer",
    profile: {
      ageGroup: "26–40",
      occupation: "Salaried Employee",
      income: "₹3 lakh – ₹6 lakh",
      conditions: ["First-time home buyer"],
    },
  },
  {
    label: "Person with disability",
    profile: {
      ageGroup: "26–40",
      occupation: "Other",
      income: "Below ₹1 lakh",
      conditions: ["Person with disability", "BPL / low-income household"],
    },
  },
];

type Result = {
  profile: CitizenProfile;
  source: Source;
  aiAnswer: string | null;
  schemes: Scheme[];
};

export default function SchemeFinder() {
  const [profile, setProfile] = useState<CitizenProfile>(DEFAULT_PROFILE);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);
  const [stateError, setStateError] = useState<string | null>(null);

  const update = <K extends keyof CitizenProfile>(
    key: K,
    value: CitizenProfile[K],
  ) => {
    setProfile((prev) => ({ ...prev, [key]: value }));
  };

  const toggleCondition = (condition: string) => {
    setProfile((prev) => ({
      ...prev,
      conditions: prev.conditions.includes(condition)
        ? prev.conditions.filter((c) => c !== condition)
        : [...prev.conditions, condition],
    }));
  };

  const applyQuickProfile = (quick: QuickProfile) => {
    setProfile({ ...DEFAULT_PROFILE, ...quick.profile });
    setStateError(null);
    setResult(null);
  };

  const handleReset = () => {
    setProfile(DEFAULT_PROFILE);
    setStateError(null);
    setResult(null);
  };

  const handleFindSchemes = async () => {
    if (profile.state.trim().length === 0) {
      setStateError("Please enter your state.");
      return;
    }
    setStateError(null);
    setLoading(true);
    const currentProfile = profile;
    const fallbackSchemes = getFallbackSchemes(currentProfile);

    try {
      const res = await fetch("/api/ai", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: createSchemePrompt(currentProfile),
          language: "English",
          mode: "scheme",
          forceAI: true,
        }),
      });
      const data = (await res.json()) as {
        answer?: string;
        source?: Source;
      };

      const source: Source = data.source ?? "fallback";
      const aiAnswer =
        res.ok &&
        AI_SOURCES.has(source) &&
        typeof data.answer === "string" &&
        data.answer.trim().length > 0
          ? data.answer.trim()
          : null;

      setResult({
        profile: currentProfile,
        source,
        aiAnswer,
        schemes: fallbackSchemes,
      });
    } catch {
      // Never fail the UI — always show local scheme suggestions.
      setResult({
        profile: currentProfile,
        source: "fallback",
        aiAnswer: null,
        schemes: fallbackSchemes,
      });
    } finally {
      setLoading(false);
    }
  };

  const selectClass =
    "w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-navy outline-none transition-colors placeholder:text-slate-400 focus:border-saffron focus:ring-2 focus:ring-saffron/30";

  const inSafeMode = result ? SAFE_MODE_SOURCES.has(result.source) : false;

  return (
    <section id="find-schemes" className="bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="text-sm font-semibold uppercase tracking-wide text-india-green">
            Personalized Assistance
          </span>
          <h2 className="mt-2 text-3xl font-bold text-navy sm:text-4xl">
            Find Government Schemes
          </h2>
          <p className="mt-3 text-slate-600">
            Answer a few simple questions and Smart Bharat will suggest schemes
            that may help you.
          </p>
        </div>

        {/* Quick profile chips */}
        <div className="mt-8">
          <p className="mb-3 text-sm font-medium text-slate-600">
            Quick fill a sample profile:
          </p>
          <div className="flex flex-wrap gap-2">
            {QUICK_PROFILES.map((quick) => (
              <button
                key={quick.label}
                type="button"
                onClick={() => applyQuickProfile(quick)}
                className="rounded-full border border-slate-200 bg-soft-blue px-3 py-1.5 text-xs font-medium text-navy transition-colors hover:border-saffron hover:bg-saffron/10"
              >
                {quick.label}
              </button>
            ))}
          </div>
        </div>

        {/* Form */}
        <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-6 shadow-card sm:p-8">
          <p className="mb-4 text-xs text-slate-500">
            <span className="text-red-500">*</span> Required field
          </p>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <label htmlFor="scheme-age" className="mb-1 block text-sm font-medium text-slate-700">
                Age group <span className="text-red-500">*</span>
              </label>
              <select
                id="scheme-age"
                value={profile.ageGroup}
                onChange={(e) => update("ageGroup", e.target.value)}
                aria-required="true"
                className={selectClass}
              >
                {AGE_GROUPS.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="scheme-state" className="mb-1 block text-sm font-medium text-slate-700">
                State <span className="text-red-500">*</span>
              </label>
              <input
                id="scheme-state"
                type="text"
                list="scheme-state-suggestions"
                value={profile.state}
                onChange={(e) => {
                  update("state", e.target.value);
                  if (stateError) setStateError(null);
                }}
                placeholder="Enter your state, e.g. Tamil Nadu, Karnataka, Maharashtra"
                aria-required="true"
                className={selectClass}
              />
              <datalist id="scheme-state-suggestions">
                {STATE_SUGGESTIONS.map((s) => (
                  <option key={s} value={s} />
                ))}
              </datalist>
              {stateError ? (
                <p className="mt-1 text-xs text-red-600">{stateError}</p>
              ) : null}
            </div>

            <div>
              <label htmlFor="scheme-area" className="mb-1 block text-sm font-medium text-slate-700">
                Area type <span className="text-red-500">*</span>
              </label>
              <select
                id="scheme-area"
                value={profile.areaType}
                onChange={(e) => update("areaType", e.target.value)}
                aria-required="true"
                className={selectClass}
              >
                {AREA_TYPES.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="scheme-occupation" className="mb-1 block text-sm font-medium text-slate-700">
                Occupation <span className="text-red-500">*</span>
              </label>
              <select
                id="scheme-occupation"
                value={profile.occupation}
                onChange={(e) => update("occupation", e.target.value)}
                aria-required="true"
                className={selectClass}
              >
                {OCCUPATIONS.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="scheme-income" className="mb-1 block text-sm font-medium text-slate-700">
                Annual family income <span className="text-red-500">*</span>
              </label>
              <select
                id="scheme-income"
                value={profile.income}
                onChange={(e) => update("income", e.target.value)}
                aria-required="true"
                className={selectClass}
              >
                {INCOMES.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="scheme-category" className="mb-1 block text-sm font-medium text-slate-700">
                Category <span className="text-red-500">*</span>
              </label>
              <select
                id="scheme-category"
                value={profile.category}
                onChange={(e) => update("category", e.target.value)}
                aria-required="true"
                className={selectClass}
              >
                {CATEGORIES.map((v) => (
                  <option key={v} value={v}>
                    {v}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Special conditions */}
          <div className="mt-6">
            <p className="mb-2 text-sm font-medium text-slate-700">
              Special conditions (optional)
            </p>
            <div className="grid gap-2 sm:grid-cols-2">
              {CONDITIONS.map((condition) => (
                <label
                  key={condition}
                  className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 transition-colors hover:border-saffron hover:bg-saffron/5"
                >
                  <input
                    type="checkbox"
                    checked={profile.conditions.includes(condition)}
                    onChange={() => toggleCondition(condition)}
                    className="h-4 w-4 rounded border-slate-300 text-saffron focus:ring-saffron"
                  />
                  {condition}
                </label>
              ))}
            </div>
          </div>

          {/* Actions */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleFindSchemes}
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-saffron px-6 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-saffron-dark hover:text-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Finding schemes…" : "Find Schemes"}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-2.5 text-sm font-semibold text-navy transition-colors hover:border-saffron hover:bg-saffron/10"
            >
              Reset
            </button>
          </div>
        </div>

        {/* Results */}
        {result ? (
          <div className="mt-8 space-y-6">
            <EligibilitySummary profile={result.profile} />

            <div className="flex flex-wrap items-center gap-2">
              <span className="text-sm font-medium text-slate-600">
                Recommendation source:
              </span>
              <SourceBadge source={result.source} />
            </div>

            {inSafeMode ? (
              <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                Smart Bharat is using safe recommendation mode to protect the
                evaluation API quota.
              </p>
            ) : null}

            {result.aiAnswer ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
                <div className="mb-2 flex items-center gap-2">
                  <span aria-hidden>🤖</span>
                  <p className="text-sm font-semibold text-navy">
                    Smart Bharat AI recommendation
                  </p>
                </div>
                <div className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
                  {result.aiAnswer}
                </div>
              </div>
            ) : null}

            <div>
              <h3 className="mb-4 text-lg font-semibold text-navy">
                Suggested schemes to check
              </h3>
              <div className="grid gap-4 sm:grid-cols-2">
                {result.schemes.map((scheme) => (
                  <SchemeCard key={scheme.id} scheme={scheme} />
                ))}
              </div>
            </div>

            <p className="text-center text-xs text-slate-500">
              These are suggestions to check, not a guarantee of eligibility.
              Rules vary by state — verify on the official portal or at your
              local office.
            </p>
          </div>
        ) : null}
      </div>
    </section>
  );
}
