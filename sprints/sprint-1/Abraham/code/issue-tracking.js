/** Sprint 1 – Abraham: issue status history, search and filtering. */
export const ISSUE_STATUSES = ["Submitted","Under Review","Assigned","In Progress","Resolved","Rejected"];
export function updateIssueStatus(issue, nextStatus, actorId, note = "", at = new Date().toISOString()) {
  if (!ISSUE_STATUSES.includes(nextStatus)) throw new Error("Unsupported issue status.");
  return {
    ...issue, status: nextStatus,
    history: [...(issue.history || []), {status: nextStatus, actorId, note: String(note).trim(), at}]
  };
}
export function filterIssues(issues, {query="", status="All", category="All"} = {}) {
  const q = query.trim().toLowerCase();
  return issues.filter(issue => {
    const matchesText = !q || [issue.id,issue.title,issue.location,issue.description].some(v => String(v || "").toLowerCase().includes(q));
    return matchesText && (status === "All" || issue.status === status) && (category === "All" || issue.category === category);
  });
}
export function progressForIssue(issue) {
  const order = ["Submitted","Under Review","Assigned","In Progress","Resolved"];
  const index = order.indexOf(issue.status);
  return {current: issue.status, step: index < 0 ? null : index + 1, total: order.length, rejected: issue.status === "Rejected"};
}
