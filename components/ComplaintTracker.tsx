"use client";

import { useCallback, useEffect, useState } from "react";
import ComplaintCard from "./ComplaintCard";
import ComplaintTimeline from "./ComplaintTimeline";
import DashboardStats from "./DashboardStats";
import PriorityBadge from "./PriorityBadge";
import StatusBadge from "./StatusBadge";
import {
  COMPLAINT_STATUS_FLOW,
  getComplaintById,
  getComplaints,
  getComplaintStats,
  getNextComplaintStatus,
  updateComplaintStatus,
  type Complaint,
} from "@/lib/complaints";

const EMPTY_STATS = { total: 0, active: 0, highPriority: 0, resolved: 0 };

function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" });
}

/** Horizontal Submitted → Under Review → Forwarded → Resolved indicator. */
function StatusProgress({ current }: { current: Complaint["status"] }) {
  const currentIndex = COMPLAINT_STATUS_FLOW.indexOf(current);
  return (
    <div className="flex items-center">
      {COMPLAINT_STATUS_FLOW.map((status, index) => {
        const reached = index <= currentIndex;
        return (
          <div key={status} className="flex flex-1 items-center last:flex-none">
            <div className="flex flex-col items-center">
              <span
                className={`flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold ${
                  reached
                    ? "bg-india-green text-white"
                    : "bg-slate-200 text-slate-500"
                }`}
              >
                {index + 1}
              </span>
              <span
                className={`mt-1 max-w-[72px] text-center text-[10px] font-medium leading-tight ${
                  reached ? "text-navy" : "text-slate-400"
                }`}
              >
                {status}
              </span>
            </div>
            {index < COMPLAINT_STATUS_FLOW.length - 1 ? (
              <div
                className={`mx-1 h-0.5 flex-1 ${
                  index < currentIndex ? "bg-india-green" : "bg-slate-200"
                }`}
              />
            ) : null}
          </div>
        );
      })}
    </div>
  );
}

export default function ComplaintTracker() {
  const [query, setQuery] = useState("");
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [stats, setStats] = useState(EMPTY_STATS);
  const [selected, setSelected] = useState<Complaint | null>(null);
  const [showList, setShowList] = useState(false);
  const [notFound, setNotFound] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  const refresh = useCallback(() => {
    setComplaints(getComplaints());
    setStats(getComplaintStats());
  }, []);

  // localStorage is browser-only, so read after mount to stay SSR-safe.
  useEffect(() => {
    refresh();
    setHydrated(true);
  }, [refresh]);

  const handleTrack = () => {
    const id = query.trim().toUpperCase();
    setShowList(false);
    if (!id) {
      setSelected(null);
      setNotFound(false);
      return;
    }
    const found = getComplaintById(id);
    setSelected(found);
    setNotFound(!found);
  };

  const handleShowAll = () => {
    setQuery("");
    setSelected(null);
    setNotFound(false);
    setShowList(true);
    refresh();
  };

  const handleViewDetails = (id: string) => {
    const found = getComplaintById(id);
    if (found) {
      setSelected(found);
      setNotFound(false);
      setShowList(false);
    }
  };

  const handleSimulateNext = () => {
    if (!selected) return;
    const next = getNextComplaintStatus(selected.status);
    const updated = updateComplaintStatus(selected.id, next);
    if (updated) {
      setSelected(updated);
      refresh();
    }
  };

  const hasComplaints = complaints.length > 0;
  const isResolved = selected?.status === "Resolved";

  return (
    <section id="track-complaints" className="bg-soft-blue py-16 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <span className="text-sm font-semibold uppercase tracking-wide text-saffron-dark">
            Transparency
          </span>
          <h2 className="mt-2 text-3xl font-bold text-navy sm:text-4xl">
            Track Your Complaints
          </h2>
          <p className="mt-3 text-slate-600">
            Use your Smart Bharat Complaint ID to check status and progress.
          </p>
        </div>

        {/* Dashboard stats */}
        <div className="mt-8">
          <DashboardStats stats={stats} />
        </div>

        {/* Search */}
        <div className="mt-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-card sm:p-6">
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") handleTrack();
              }}
              placeholder="Enter Complaint ID, e.g. SB-20260707-4821"
              className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm text-navy outline-none transition-colors placeholder:text-slate-400 focus:border-saffron focus:ring-2 focus:ring-saffron/30"
            />
            <button
              type="button"
              onClick={handleTrack}
              className="rounded-xl bg-saffron px-5 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-saffron-dark hover:text-white"
            >
              Track Complaint
            </button>
            <button
              type="button"
              onClick={handleShowAll}
              className="rounded-xl border border-navy bg-white px-5 py-2.5 text-sm font-semibold text-navy transition-colors hover:bg-navy hover:text-white"
            >
              Show All Complaints
            </button>
          </div>

          {notFound ? (
            <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
              No complaint found with this ID. Please check the ID or submit a
              new complaint.
            </p>
          ) : null}
        </div>

        {/* Empty state (only after we've read localStorage) */}
        {hydrated && !hasComplaints ? (
          <div className="mt-6 rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-sm text-slate-600">
              No complaints submitted yet.{" "}
              <a href="#report-issue" className="font-semibold text-saffron-dark">
                Report an issue
              </a>{" "}
              to start tracking.
            </p>
          </div>
        ) : null}

        {/* Complaint detail */}
        {selected ? (
          <div className="mt-6 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card">
            <div className="border-b border-slate-200 bg-navy px-6 py-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-medium text-slate-300">
                    Complaint ID
                  </p>
                  <p className="text-lg font-bold tracking-wide text-white">
                    {selected.id}
                  </p>
                </div>
                <StatusBadge status={selected.status} />
              </div>
            </div>

            <div className="space-y-6 p-6">
              {/* Progress indicator */}
              <StatusProgress current={selected.status} />

              <div>
                <h3 className="text-lg font-semibold text-navy">
                  {selected.title}
                </h3>
                <div className="mt-2 flex flex-wrap items-center gap-2">
                  <PriorityBadge priority={selected.priority} />
                  <span className="text-xs text-slate-400">
                    Created {formatDate(selected.createdAt)}
                  </span>
                </div>
              </div>

              <dl className="grid gap-4 sm:grid-cols-2">
                <div>
                  <dt className="text-xs font-medium text-slate-500">
                    Category
                  </dt>
                  <dd className="text-sm font-semibold text-navy">
                    {selected.category}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-medium text-slate-500">
                    Location
                  </dt>
                  <dd className="text-sm font-semibold text-navy">
                    {selected.location}
                    {selected.pincode ? ` — ${selected.pincode}` : ""}
                  </dd>
                </div>
                <div className="sm:col-span-2">
                  <dt className="text-xs font-medium text-slate-500">
                    Suggested department
                  </dt>
                  <dd className="text-sm font-semibold text-navy">
                    {selected.department}
                  </dd>
                </div>
              </dl>

              <div>
                <p className="mb-1 text-xs font-medium text-slate-500">
                  Description
                </p>
                <p className="whitespace-pre-line text-sm leading-relaxed text-slate-700">
                  {selected.description}
                </p>
              </div>

              <div>
                <p className="mb-2 text-xs font-medium text-slate-500">
                  Complaint draft
                </p>
                <div className="max-h-56 overflow-y-auto whitespace-pre-line rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-700">
                  {selected.aiDraft}
                </div>
              </div>

              <div>
                <p className="mb-3 text-xs font-medium text-slate-500">
                  Timeline
                </p>
                <ComplaintTimeline timeline={selected.timeline} />
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleSimulateNext}
                  disabled={isResolved}
                  className="inline-flex items-center gap-2 rounded-xl bg-india-green px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-india-green-dark disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isResolved ? "Complaint Resolved" : "Simulate Next Status"}
                </button>
                <button
                  type="button"
                  onClick={handleShowAll}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-navy transition-colors hover:border-saffron hover:bg-saffron/10"
                >
                  Back to All Complaints
                </button>
              </div>
            </div>
          </div>
        ) : null}

        {/* Complaints list */}
        {showList && hasComplaints ? (
          <div className="mt-6">
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500">
              All Complaints ({complaints.length})
            </h3>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {complaints.map((complaint) => (
                <ComplaintCard
                  key={complaint.id}
                  complaint={complaint}
                  onViewDetails={handleViewDetails}
                />
              ))}
            </div>
          </div>
        ) : null}

        {/* Recent complaints (shown when not searching/listing/detailing) */}
        {!selected && !showList && hasComplaints ? (
          <div className="mt-6">
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500">
              Recent Complaints
            </h3>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {complaints.slice(0, 3).map((complaint) => (
                <ComplaintCard
                  key={complaint.id}
                  complaint={complaint}
                  onViewDetails={handleViewDetails}
                />
              ))}
            </div>
          </div>
        ) : null}

        {/* Transparency note */}
        <p className="mt-6 text-center text-xs text-slate-500">
          Smart Bharat local tracking is a demo tracker for citizens. Final
          resolution depends on the official civic department.
        </p>
      </div>
    </section>
  );
}
