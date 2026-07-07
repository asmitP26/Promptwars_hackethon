"use client";

import { useMemo, useState } from "react";
import DocumentChecklistCard from "./DocumentChecklistCard";
import {
  checkDocumentReadiness,
  getAllServices,
  getDocumentRequirements,
  type ReadinessResult,
} from "@/lib/documents";

const SERVICES = getAllServices();

export default function DocumentChecker() {
  const [service, setService] = useState<string>(SERVICES[0]);
  const [selected, setSelected] = useState<string[]>([]);
  const [result, setResult] = useState<ReadinessResult | null>(null);

  const requirement = useMemo(
    () => getDocumentRequirements(service),
    [service],
  );

  const handleServiceChange = (value: string) => {
    setService(value);
    setSelected([]);
    setResult(null);
  };

  const toggleDoc = (doc: string) => {
    setSelected((prev) =>
      prev.includes(doc) ? prev.filter((d) => d !== doc) : [...prev, doc],
    );
    setResult(null);
  };

  const handleCheck = () => {
    setResult(checkDocumentReadiness(service, selected));
  };

  const handleReset = () => {
    setSelected([]);
    setResult(null);
  };

  return (
    <section id="document-checker" className="bg-soft-blue py-16 sm:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="text-sm font-semibold uppercase tracking-wide text-saffron-dark">
            Document Help
          </span>
          <h2 className="mt-2 text-3xl font-bold text-navy sm:text-4xl">
            Document Readiness Checker
          </h2>
          <p className="mt-3 text-slate-600">
            Check whether you have the common documents needed before applying
            for a service.
          </p>
        </div>

        <div className="mt-8 rounded-3xl border border-slate-200 bg-white p-6 shadow-card sm:p-8">
          <div>
            <label
              htmlFor="doc-service"
              className="mb-1 block text-sm font-medium text-slate-700"
            >
              Choose a service
            </label>
            <select
              id="doc-service"
              value={service}
              onChange={(e) => handleServiceChange(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-navy outline-none transition-colors focus:border-saffron focus:ring-2 focus:ring-saffron/30"
            >
              {SERVICES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {requirement ? (
            <>
              <p className="mt-3 text-sm text-slate-600">
                {requirement.description}
              </p>

              <div className="mt-5">
                <p className="mb-2 text-sm font-medium text-slate-700">
                  Which of these do you already have?
                </p>
                <div className="grid gap-2 sm:grid-cols-2">
                  {requirement.requiredDocuments.map((doc) => (
                    <label
                      key={doc}
                      className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-700 transition-colors hover:border-saffron hover:bg-saffron/5"
                    >
                      <input
                        type="checkbox"
                        checked={selected.includes(doc)}
                        onChange={() => toggleDoc(doc)}
                        className="h-4 w-4 rounded border-slate-300 text-saffron focus:ring-saffron"
                      />
                      {doc}
                    </label>
                  ))}
                </div>
              </div>

              {requirement.optionalDocuments.length > 0 ? (
                <div className="mt-4">
                  <p className="mb-2 text-sm font-medium text-slate-700">
                    Optional / helpful documents
                  </p>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {requirement.optionalDocuments.map((doc) => (
                      <label
                        key={doc}
                        className="flex cursor-pointer items-center gap-2 rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-600 transition-colors hover:border-saffron hover:bg-saffron/5"
                      >
                        <input
                          type="checkbox"
                          checked={selected.includes(doc)}
                          onChange={() => toggleDoc(doc)}
                          className="h-4 w-4 rounded border-slate-300 text-saffron focus:ring-saffron"
                        />
                        {doc}
                      </label>
                    ))}
                  </div>
                </div>
              ) : null}

              <div className="mt-6 flex flex-col gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={handleCheck}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-saffron px-6 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-saffron-dark hover:text-white"
                >
                  Check Readiness
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-2.5 text-sm font-semibold text-navy transition-colors hover:border-saffron hover:bg-saffron/10"
                >
                  Reset
                </button>
              </div>
            </>
          ) : null}
        </div>

        {result && requirement ? (
          <div className="mt-8">
            <DocumentChecklistCard
              result={result}
              whereToApply={requirement.whereToApply}
              citizenTip={requirement.citizenTip}
            />
          </div>
        ) : null}
      </div>
    </section>
  );
}
