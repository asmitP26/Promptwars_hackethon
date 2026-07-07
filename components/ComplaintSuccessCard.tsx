"use client";

import { useState } from "react";
import PriorityBadge from "./PriorityBadge";
import type { Complaint } from "@/lib/complaints";

type Props = {
  complaint: Complaint;
  onReset: () => void;
};

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("en-IN", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

export default function ComplaintSuccessCard({ complaint, onReset }: Props) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(complaint.id);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard may be blocked — the ID is still shown on screen to copy.
      setCopied(false);
    }
  };

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card">
      {/* Success header */}
      <div className="flex items-center gap-3 bg-india-green/10 px-6 py-5">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-india-green text-xl text-white">
          ✓
        </span>
        <div>
          <h3 className="text-lg font-bold text-india-green">
            Complaint submitted successfully
          </h3>
          <p className="text-sm text-slate-600">
            Save your Complaint ID to track this complaint later.
          </p>
        </div>
      </div>

      <div className="space-y-5 p-6">
        {/* ID + priority */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-soft-blue p-4">
          <div>
            <p className="text-xs font-medium text-slate-500">Complaint ID</p>
            <p className="text-xl font-bold tracking-wide text-navy">
              {complaint.id}
            </p>
          </div>
          <PriorityBadge priority={complaint.priority} />
        </div>

        {/* Details grid */}
        <dl className="grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium text-slate-500">Category</dt>
            <dd className="text-sm font-semibold text-navy">
              {complaint.category}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Location</dt>
            <dd className="text-sm font-semibold text-navy">
              {complaint.location}
              {complaint.pincode ? ` — ${complaint.pincode}` : ""}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">
              Suggested department
            </dt>
            <dd className="text-sm font-semibold text-navy">
              {complaint.department}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Status</dt>
            <dd>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-navy/10 px-2.5 py-1 text-xs font-semibold text-navy">
                <span className="h-1.5 w-1.5 rounded-full bg-navy" />
                {complaint.status}
              </span>
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs font-medium text-slate-500">Created</dt>
            <dd className="text-sm font-semibold text-navy">
              {formatDate(complaint.createdAt)}
            </dd>
          </div>
        </dl>

        {/* AI draft preview */}
        <div>
          <p className="mb-2 text-xs font-medium text-slate-500">
            Complaint draft
          </p>
          <div className="max-h-56 overflow-y-auto whitespace-pre-line rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
            {complaint.aiDraft}
          </div>
        </div>

        <p className="rounded-xl bg-saffron/10 px-4 py-3 text-sm font-medium text-saffron-dark">
          📌 Save this Complaint ID to track your complaint:{" "}
          <span className="font-bold">{complaint.id}</span>
        </p>

        {/* Actions */}
        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-navy px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-navy-light"
          >
            {copied ? "Copied!" : "Copy Complaint ID"}
          </button>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-navy transition-colors hover:border-saffron hover:bg-saffron/10"
          >
            Report Another Issue
          </button>
        </div>
      </div>
    </div>
  );
}
