/**
 * Complaint helpers for Smart Bharat — Report a Public Issue.
 *
 * No database: complaints are stored in the browser's localStorage. All
 * localStorage access is guarded for SSR (Next.js can render on the server,
 * where `window` is undefined).
 */

export type ComplaintStatus =
  | "Submitted"
  | "Under Review"
  | "Forwarded"
  | "Resolved";

export type ComplaintPriority = "Low" | "Medium" | "High" | "Critical";

export type Complaint = {
  id: string;
  category: string;
  location: string;
  pincode?: string;
  description: string;
  urgency: string;
  citizenName?: string;
  citizenPhone?: string;
  title: string;
  department: string;
  priority: ComplaintPriority;
  aiDraft: string;
  source: string;
  status: ComplaintStatus;
  createdAt: string;
  timeline: {
    status: ComplaintStatus;
    date: string;
    note: string;
  }[];
};

/** Fields needed to build a local complaint draft. */
export type ComplaintDraftInput = {
  category: string;
  location: string;
  description: string;
  urgency: string;
  citizenName?: string;
};

const STORAGE_KEY = "smart-bharat-complaints";

/** Category -> suggested department/authority. */
const DEPARTMENT_MAP: Record<string, string> = {
  "Broken Streetlight": "Municipal Corporation / Electricity Department",
  "Garbage Collection": "Municipal Corporation / Sanitation Department",
  "Water Supply": "Water Board / Municipal Corporation",
  "Road Damage": "Public Works Department / Municipal Corporation",
  "Drainage/Sewage": "Drainage Board / Municipal Corporation",
  Electricity: "Electricity Board",
  "Public Transport": "Transport Department",
  "Noise Complaint": "Local Police / Pollution Control Board",
  "Safety Concern": "Local Police / Municipal Authority",
  Other: "Local Municipal Office",
};

const PRIORITY_RANK: Record<ComplaintPriority, number> = {
  Low: 0,
  Medium: 1,
  High: 2,
  Critical: 3,
};

/** Generate a complaint id like SB-20260707-4821. */
export function generateComplaintId(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = String(Math.floor(1000 + Math.random() * 9000));
  return `SB-${y}${m}${d}-${rand}`;
}

/** Map a category to its most likely responsible department/authority. */
export function inferDepartment(category: string): string {
  return DEPARTMENT_MAP[category] ?? DEPARTMENT_MAP.Other;
}

/** Return the higher of two priorities. */
function maxPriority(
  a: ComplaintPriority,
  b: ComplaintPriority,
): ComplaintPriority {
  return PRIORITY_RANK[a] >= PRIORITY_RANK[b] ? a : b;
}

/** Base priority derived purely from the urgency selection. */
function priorityFromUrgency(urgency: string): ComplaintPriority {
  switch (urgency) {
    case "Emergency":
      return "Critical";
    case "High":
      return "High";
    case "Medium":
      return "Medium";
    default:
      return "Low";
  }
}

/**
 * Infer complaint priority from category, urgency, and description.
 * - Emergency -> Critical, High -> High, Medium -> Medium, Low -> Low
 * - Safety Concern + High/Emergency -> Critical
 * - Water Supply / Drainage near a school or hospital -> at least High
 */
export function inferPriority(
  category: string,
  urgency: string,
  description: string,
): ComplaintPriority {
  if (
    category === "Safety Concern" &&
    (urgency === "High" || urgency === "Emergency")
  ) {
    return "Critical";
  }

  let priority = priorityFromUrgency(urgency);

  const nearSensitive = /\b(school|hospital|clinic|college)\b/i.test(
    description,
  );
  if (
    (category === "Water Supply" || category === "Drainage/Sewage") &&
    nearSensitive
  ) {
    priority = maxPriority(priority, "High");
  }

  return priority;
}

/** Short human-readable reason for the assigned priority. */
function priorityReason(priority: ComplaintPriority): string {
  switch (priority) {
    case "Critical":
      return "Flagged as an emergency or safety-related issue that needs immediate attention.";
    case "High":
      return "High urgency, or it affects essential services or sensitive areas like schools and hospitals.";
    case "Medium":
      return "Moderate impact on daily life; should be resolved soon.";
    default:
      return "Low immediate risk; can be handled in the routine schedule.";
  }
}

/** Turn raw citizen input into a polite, professional description. */
function professionalDescription(input: ComplaintDraftInput): string {
  const topic = input.category.toLowerCase();
  const details = input.description.trim();
  return [
    `I would like to report a ${topic} issue at ${input.location.trim()}.`,
    details.length > 0 ? details : "",
    "This is causing inconvenience to local residents and needs attention from the concerned authority. Kindly look into the matter and take the necessary action at the earliest.",
  ]
    .filter(Boolean)
    .join(" ");
}

/**
 * Build a useful, structured complaint draft locally (no AI). Used as a
 * reliable fallback when Gemini is unavailable, on cooldown, or rate-limited.
 */
export function createLocalComplaintDraft(input: ComplaintDraftInput): string {
  const department = inferDepartment(input.category);
  const priority = inferPriority(
    input.category,
    input.urgency,
    input.description,
  );
  const name = input.citizenName?.trim() || "A concerned citizen";

  return [
    `1. Complaint title: ${input.category} issue at ${input.location.trim()}`,
    "",
    `2. Complaint description:`,
    professionalDescription(input),
    "",
    `3. Suggested department/authority: ${department}`,
    "",
    `4. Priority level: ${priority}`,
    "",
    `5. Why this priority: ${priorityReason(priority)}`,
    "",
    `6. Recommended citizen action: Submit this complaint to the ${department} through their grievance app, portal, or helpline, and keep the complaint ID for follow-up.`,
    "",
    "7. Next steps:",
    "- Note the exact location and, if possible, attach a photo when filing.",
    "- Share the complaint ID with neighbours facing the same issue so they can add weight to it.",
    "- Follow up if the issue is not resolved within the expected time.",
    "",
    `Filed by: ${name}`,
    "",
    "Note: Government processes vary by state and city — confirm the exact office on your local official portal.",
  ].join("\n");
}

/** Read all saved complaints (newest first). Browser-only. */
export function getComplaints(): Complaint[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Complaint[]) : [];
  } catch {
    return [];
  }
}

/** Persist a complaint to localStorage (prepended so newest is first). */
export function saveComplaint(complaint: Complaint): void {
  if (typeof window === "undefined") return;
  try {
    const existing = getComplaints();
    const next = [complaint, ...existing];
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    // localStorage may be unavailable (private mode / quota) — fail silently.
  }
}

/** Look up a single complaint by its id. Browser-only. */
export function getComplaintById(id: string): Complaint | null {
  if (typeof window === "undefined") return null;
  return getComplaints().find((c) => c.id === id) ?? null;
}

/** Ordered status progression for a complaint. */
export const COMPLAINT_STATUS_FLOW: ComplaintStatus[] = [
  "Submitted",
  "Under Review",
  "Forwarded",
  "Resolved",
];

/** Timeline note shown when a complaint reaches each status. */
export const STATUS_NOTES: Record<ComplaintStatus, string> = {
  Submitted: "Complaint received by Smart Bharat.",
  "Under Review": "Complaint is being reviewed by the suggested department.",
  Forwarded: "Complaint has been forwarded to the relevant civic authority.",
  Resolved: "Complaint marked as resolved in the Smart Bharat tracker.",
};

/**
 * Next status in the progression. "Resolved" is terminal and returns itself.
 */
export function getNextComplaintStatus(
  currentStatus: ComplaintStatus,
): ComplaintStatus {
  const index = COMPLAINT_STATUS_FLOW.indexOf(currentStatus);
  if (index === -1 || index >= COMPLAINT_STATUS_FLOW.length - 1) {
    return "Resolved";
  }
  return COMPLAINT_STATUS_FLOW[index + 1];
}

/**
 * Update a complaint's status and append a timeline entry. Browser-only.
 * Returns the updated complaint, or null if not found / no change.
 */
export function updateComplaintStatus(
  id: string,
  status: ComplaintStatus,
): Complaint | null {
  if (typeof window === "undefined") return null;
  try {
    const complaints = getComplaints();
    const index = complaints.findIndex((c) => c.id === id);
    if (index === -1) return null;

    const current = complaints[index];
    if (current.status === status) return current;

    const updated: Complaint = {
      ...current,
      status,
      timeline: [
        ...current.timeline,
        {
          status,
          date: new Date().toISOString(),
          note: STATUS_NOTES[status],
        },
      ],
    };

    complaints[index] = updated;
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(complaints));
    return updated;
  } catch {
    return null;
  }
}

/** Aggregate stats for the tracking dashboard. Browser-only. */
export function getComplaintStats(): {
  total: number;
  active: number;
  highPriority: number;
  resolved: number;
} {
  const complaints = getComplaints();
  let active = 0;
  let highPriority = 0;
  let resolved = 0;

  for (const c of complaints) {
    if (c.status === "Resolved") {
      resolved += 1;
    } else {
      active += 1;
    }
    if (c.priority === "High" || c.priority === "Critical") {
      highPriority += 1;
    }
  }

  return { total: complaints.length, active, highPriority, resolved };
}

