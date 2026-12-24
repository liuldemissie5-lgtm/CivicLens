/** Sprint 1 – Abraham: issue status history, search, filtering, and tracking diagnostics. */

export const ISSUE_STATUSES = ["Submitted", "Under Review", "Assigned", "In Progress", "Resolved", "Rejected"];

export const ISSUE_PRIORITIES = ["Low", "Normal", "High", "Urgent"];

export const ISSUE_CATEGORIES = [
  "Classroom Equipment",
  "Furniture",
  "Water",
  "Electricity",
  "Internet",
  "Dormitory",
  "Cleanliness",
  "Roads & Walkways",
  "Other"
];

export const ALLOWED_STATUS_TRANSITIONS = {
  Submitted: ["Under Review", "Assigned", "In Progress", "Rejected"],
  "Under Review": ["Assigned", "In Progress", "Rejected"],
  Assigned: ["In Progress", "Resolved", "Rejected"],
  "In Progress": ["Resolved", "Rejected"],
  Resolved: [],
  Rejected: []
};

/** Check whether moving between two statuses follows the recommended Sprint 1 workflow. */
export function canTransitionStatus(fromStatus, toStatus) {
  if (!ISSUE_STATUSES.includes(fromStatus) || !ISSUE_STATUSES.includes(toStatus)) return false;
  return ALLOWED_STATUS_TRANSITIONS[fromStatus].includes(toStatus);
}

/** Update an issue status and append a tracking history entry. */
export function updateIssueStatus(issue, nextStatus, actorId, note = "", at = new Date().toISOString()) {
  if (!ISSUE_STATUSES.includes(nextStatus)) throw new Error("Unsupported issue status.");
  return {
    ...issue,
    status: nextStatus,
    history: [...(issue.history || []), {status: nextStatus, actorId, note: String(note).trim(), at}]
  };
}

/** Enforce allowed Sprint 1 status transitions and rejection reason before updating status. */
export function transitionIssueStatus(issue, nextStatus, actorId, note = "", at = new Date().toISOString()) {
  if (!canTransitionStatus(issue?.status, nextStatus)) {
    throw new Error(`Invalid status transition from '${issue?.status || "unknown"}' to '${nextStatus}'.`);
  }
  if (nextStatus === "Rejected" && !String(note || "").trim()) {
    throw new Error("Provide a note when rejecting an issue.");
  }
  return updateIssueStatus(issue, nextStatus, actorId, note, at);
}

/** Update an issue priority level and record the change in history. */
export function setIssuePriority(issue, nextPriority, actorId, note = "", at = new Date().toISOString()) {
  if (!ISSUE_PRIORITIES.includes(nextPriority)) {
    throw new Error("Unsupported issue priority.");
  }
  const reason = String(note || "").trim() || `Priority set to ${nextPriority}`;
  return {
    ...issue,
    priority: nextPriority,
    history: [...(issue.history || []), {status: issue.status, actorId, note: reason, at}]
  };
}

/** Filter and optionally sort issues by search text, status, category, department, and priority. */
export function filterIssues(
  issues,
  {query = "", status = "All", category = "All", department = "All", priority = "All", sortBy = null} = {}
) {
  const q = String(query || "").trim().toLowerCase();
  const filtered = issues.filter(issue => {
    const matchesText =
      !q ||
      [issue.id, issue.title, issue.category, issue.location, issue.description, issue.department].some(v =>
        String(v || "").toLowerCase().includes(q)
      );
    const matchesStatus = status === "All" || issue.status === status;
    const matchesCategory = category === "All" || issue.category === category;
    const matchesDepartment = department === "All" || (issue.department || "Unassigned") === department;
    const matchesPriority = priority === "All" || (issue.priority || "Normal") === priority;
    return matchesText && matchesStatus && matchesCategory && matchesDepartment && matchesPriority;
  });

  if (sortBy === "newest") {
    return [...filtered].sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
  }
  if (sortBy === "oldest") {
    return [...filtered].sort((a, b) => String(a.createdAt || "").localeCompare(String(b.createdAt || "")));
  }
  return filtered;
}

/** Compute step progress across the 5 active lifecycle stages. */
export function progressForIssue(issue) {
  const order = ["Submitted", "Under Review", "Assigned", "In Progress", "Resolved"];
  const index = order.indexOf(issue.status);
  const rejected = issue.status === "Rejected";
  return {
    current: issue.status,
    step: index < 0 ? null : index + 1,
    total: order.length,
    rejected,
    percent: index < 0 ? 0 : Math.round(((index + 1) / order.length) * 100)
  };
}

/** Build a chronological status/progress timeline from issue records. */
export function getTrackingTimeline(issue) {
  const events = [];
  for (const entry of issue?.history || []) {
    events.push({
      status: entry.status,
      actorId: entry.actorId || "",
      note: entry.note || "",
      at: entry.at || "",
      source: "history"
    });
  }
  for (const entry of issue?.progress || []) {
    events.push({
      status: entry.status,
      actorId: entry.staffId || "",
      note: entry.note || "",
      at: entry.at || "",
      source: "progress"
    });
  }

  const seenExact = new Set();
  const deduped = events.filter(item => {
    const key = `${item.status}|${item.at}|${item.note}`;
    if (seenExact.has(key)) return false;
    seenExact.add(key);
    return true;
  });

  if (issue?.createdAt && !deduped.some(item => item.status === "Submitted")) {
    deduped.push({
      status: "Submitted",
      actorId: issue.createdBy || "",
      note: "Issue submitted",
      at: issue.createdAt,
      source: "created"
    });
  }
  if (
    issue?.assignment?.assignedAt &&
    !deduped.some(item => item.status === "Assigned" && item.at === issue.assignment.assignedAt)
  ) {
    deduped.push({
      status: "Assigned",
      actorId: issue.assignment.assignedBy || "",
      note: `Assigned to ${issue.assignment.department || issue.department || "department"}`,
      at: issue.assignment.assignedAt,
      source: "assignment"
    });
  }

  return deduped.sort((a, b) => String(a.at).localeCompare(String(b.at)));
}

/** Summarize issue counts grouped by all supported statuses. */
export function summarizeTrackingCounts(issues = []) {
  const byStatus = Object.fromEntries(ISSUE_STATUSES.map(status => [status, 0]));
  for (const issue of issues) {
    if (Object.hasOwn(byStatus, issue.status)) byStatus[issue.status] += 1;
  }
  return {total: issues.length, byStatus};
}

/** Derive filter dropdown options from the current issue set. */
export function getFilterOptions(issues = []) {
  const categories = [...new Set([...ISSUE_CATEGORIES, ...issues.map(i => i.category).filter(Boolean)])];
  const departments = [...new Set(issues.map(i => i.department || "Unassigned"))];
  return {
    statuses: ["All", ...ISSUE_STATUSES],
    categories: ["All", ...categories],
    departments: ["All", ...departments],
    priorities: ["All", ...ISSUE_PRIORITIES]
  };
}

/** Check tracking data consistency and return any detected defects. */
export function validateTrackingConsistency(issue) {
  const defects = [];
  if (!String(issue?.id || "").trim()) defects.push("Issue ID is missing.");
  if (!String(issue?.createdAt || "").trim()) defects.push("Creation timestamp is missing.");
  if (!ISSUE_STATUSES.includes(issue?.status)) defects.push(`Unsupported status: ${issue?.status || "empty"}.`);
  if (["Assigned", "In Progress", "Resolved"].includes(issue?.status) && !String(issue?.department || "").trim()) {
    defects.push(`Status '${issue.status}' requires an assigned department.`);
  }
  return {valid: defects.length === 0, defects};
}

/** Look up an issue by reference ID (case-insensitive, trimmed). */
export function findIssueById(issues = [], issueId) {
  const target = String(issueId || "").trim().toLowerCase();
  if (!target) return null;
  return issues.find(issue => String(issue?.id || "").trim().toLowerCase() === target) || null;
}

/** Build a compact tracking summary view for an issue. */
export function getIssueTrackingSummary(issue, now = new Date().toISOString()) {
  const timeline = getTrackingTimeline(issue);
  const latest = timeline[timeline.length - 1] || null;
  const lastUpdatedAt = latest?.at || issue?.createdAt || null;
  const createdMs = Date.parse(issue?.createdAt || "");
  const nowMs = Date.parse(now);
  const ageHours =
    Number.isFinite(createdMs) && Number.isFinite(nowMs)
      ? Math.max(0, Math.round(((nowMs - createdMs) / 3600000) * 10) / 10)
      : null;

  return {
    id: issue?.id || "",
    status: issue?.status || "",
    priority: issue?.priority || "Normal",
    progress: progressForIssue(issue),
    timelineCount: timeline.length,
    lastUpdatedAt,
    lastActorId: latest?.actorId || issue?.createdBy || "",
    isClosed: ["Resolved", "Rejected"].includes(issue?.status),
    ageHours
  };
}

/** Find open issues with no tracking update within maxHoursOpen hours, oldest activity first. */
export function findStaleIssues(issues = [], maxHoursOpen = 48, now = new Date().toISOString()) {
  const nowMs = Date.parse(now);
  if (!Number.isFinite(nowMs) || maxHoursOpen < 0) return [];
  const cutoffMs = maxHoursOpen * 3600000;

  return issues
    .filter(issue => !["Resolved", "Rejected"].includes(issue?.status))
    .map(issue => {
      const timeline = getTrackingTimeline(issue);
      const latestAt = timeline[timeline.length - 1]?.at || issue?.createdAt || "";
      const latestMs = Date.parse(latestAt);
      const idleMs = Number.isFinite(latestMs) ? nowMs - latestMs : -1;
      return {issue, idleMs};
    })
    .filter(entry => entry.idleMs >= cutoffMs)
    .sort((a, b) => b.idleMs - a.idleMs)
    .map(entry => entry.issue);
}

/** Count issues grouped by category. */
export function groupIssuesByCategory(issues = []) {
  return issues.reduce((counts, issue) => {
    const key = issue?.category || "Other";
    counts[key] = (counts[key] || 0) + 1;
    return counts;
  }, {});
}
