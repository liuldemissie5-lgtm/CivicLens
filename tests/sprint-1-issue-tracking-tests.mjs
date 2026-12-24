import assert from "node:assert/strict";
import {
  ISSUE_STATUSES,
  ISSUE_PRIORITIES,
  ISSUE_CATEGORIES,
  ALLOWED_STATUS_TRANSITIONS,
  canTransitionStatus,
  updateIssueStatus,
  transitionIssueStatus,
  setIssuePriority,
  filterIssues,
  progressForIssue,
  getTrackingTimeline,
  summarizeTrackingCounts,
  getFilterOptions,
  validateTrackingConsistency,
  findIssueById,
  getIssueTrackingSummary,
  findStaleIssues,
  groupIssuesByCategory
} from "../sprints/sprint-1/Abraham/code/issue-tracking.js";

const base = {
  id: "CL-1001",
  title: "Broken projector",
  category: "Classroom Equipment",
  location: "Block B, Room 204",
  description: "Projector fails to turn on during morning lecture.",
  department: "",
  status: "Submitted",
  priority: "Normal",
  createdBy: "u-student",
  createdAt: "2026-12-18T10:00:00.000Z",
  history: [{status: "Submitted", actorId: "u-student", note: "Issue submitted", at: "2026-12-18T10:00:00.000Z"}]
};

assert.equal(ISSUE_STATUSES.length, 6);
assert.equal(ISSUE_PRIORITIES.includes("Urgent"), true);
assert.equal(ISSUE_CATEGORIES.includes("Internet"), true);
assert.ok(ALLOWED_STATUS_TRANSITIONS.Submitted.includes("Assigned"));

assert.equal(canTransitionStatus("Submitted", "Assigned"), true);
assert.equal(canTransitionStatus("Resolved", "Submitted"), false);

const assigned = {
  ...updateIssueStatus(base, "Assigned", "u-admin", "Routed to IT", "2026-12-18T10:15:00.000Z"),
  department: "IT Support",
  assignment: {department: "IT Support", assignedBy: "u-admin", assignedAt: "2026-12-18T10:15:00.000Z"}
};
const tracked = transitionIssueStatus(assigned, "In Progress", "u-staff", "Inspecting room", "2026-12-18T10:30:00.000Z");
const prioritized = setIssuePriority(tracked, "High", "u-admin", "Lecture hall impact", "2026-12-18T10:35:00.000Z");
const resolved = transitionIssueStatus(prioritized, "Resolved", "u-staff", "Lamp replaced", "2026-12-18T12:00:00.000Z");

const rejected = transitionIssueStatus(
  {...base, id: "CL-1002", category: "Water", createdAt: "2026-12-18T11:00:00.000Z"},
  "Rejected",
  "u-admin",
  "Duplicate report",
  "2026-12-18T11:10:00.000Z"
);

assert.throws(() => updateIssueStatus(base, "Unknown", "u-admin"), /Unsupported issue status/);
assert.throws(() => setIssuePriority(tracked, "Critical", "u-admin"), /Unsupported issue priority/);
assert.throws(() => transitionIssueStatus(resolved, "Submitted", "u-staff"), /Invalid status transition/);
assert.throws(() => transitionIssueStatus(base, "Rejected", "u-admin", "  "), /note when rejecting/);

assert.equal(progressForIssue(prioritized).step, 4);
assert.equal(progressForIssue(prioritized).percent, 80);
assert.equal(progressForIssue(rejected).rejected, true);

const timeline = getTrackingTimeline(prioritized);
assert.equal(timeline.length, 4);
assert.deepEqual(timeline.map(t => t.status), ["Submitted", "Assigned", "In Progress", "In Progress"]);

assert.equal(filterIssues([prioritized, rejected], {query: "IT Support", status: "In Progress", category: "Classroom Equipment", priority: "High"}).length, 1);
assert.equal(filterIssues([prioritized, rejected], {department: "IT Support"}).length, 1);
assert.equal(filterIssues([prioritized, rejected], {sortBy: "newest"})[0].id, rejected.id);
assert.equal(filterIssues([prioritized, rejected], {sortBy: "oldest"})[0].id, prioritized.id);

const counts = summarizeTrackingCounts([prioritized, rejected]);
assert.equal(counts.total, 2);
assert.equal(counts.byStatus["In Progress"], 1);
assert.equal(counts.byStatus.Rejected, 1);

const opts = getFilterOptions([prioritized, rejected]);
assert.equal(opts.statuses[0], "All");
assert.equal(opts.departments.includes("IT Support"), true);
assert.equal(opts.priorities.includes("Urgent"), true);

assert.equal(validateTrackingConsistency(prioritized).valid, true);
assert.equal(validateTrackingConsistency({id: "CL-BAD", createdAt: "2026-12-18T10:00:00.000Z", status: "Assigned", department: ""}).valid, false);

assert.equal(findIssueById([prioritized, rejected], " cl-1001 ").id, "CL-1001");
assert.equal(findIssueById([prioritized], "CL-MISSING"), null);

const summary = getIssueTrackingSummary(prioritized, "2026-12-20T10:00:00.000Z");
assert.equal(summary.priority, "High");
assert.equal(summary.isClosed, false);
assert.equal(summary.ageHours, 48);

assert.equal(findStaleIssues([prioritized, resolved, rejected], 24, "2026-12-20T10:35:00.000Z").length, 1);
assert.equal(findStaleIssues([prioritized], 72, "2026-12-20T10:35:00.000Z").length, 0);
assert.equal(groupIssuesByCategory([prioritized, rejected])["Classroom Equipment"], 1);

console.log("CivicLens Sprint 1 issue-tracking tests passed.");
