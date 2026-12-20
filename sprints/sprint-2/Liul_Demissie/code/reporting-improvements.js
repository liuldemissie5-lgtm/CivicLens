/** Sprint 2 – Liul Demissie: report editing, duplicate checks and input cleanup. */
export function normalizeIssueInput(input) {
  return Object.fromEntries(["title","category","location","description"].map(k => [k, String(input?.[k] || "").trim().replace(/\s+/g," ")]));
}
export function canEditIssue(issue, studentId) {
  return issue.createdBy === studentId && issue.status === "Submitted";
}
export function editSubmittedIssue(issue, changes, studentId) {
  if (!canEditIssue(issue, studentId)) throw new Error("Only the owner may edit a report while it is Submitted.");
  const clean = normalizeIssueInput({...issue,...changes});
  if (!clean.title || !clean.location || clean.description.length < 10) throw new Error("Complete all required fields; description needs 10 characters.");
  return {...issue,...clean,updatedAt:new Date().toISOString()};
}
export function findPossibleDuplicates(issues, input) {
  const title = String(input.title || "").trim().toLowerCase();
  const location = String(input.location || "").trim().toLowerCase();
  return issues.filter(i => i.title.toLowerCase() === title && i.location.toLowerCase() === location);
}
