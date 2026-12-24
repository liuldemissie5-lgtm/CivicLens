/** Sprint 2 – Ribkage: department staff progress and resolution records. */
export function recordProgress(issue, staffId, status, note) {
  if (!["In Progress","Resolved"].includes(status)) throw new Error("Staff may set In Progress or Resolved.");
  const cleanNote = String(note || "").trim();
  if (!cleanNote) throw new Error("A progress or resolution note is required.");
  return {...issue,status,progress:[...(issue.progress || []),{staffId,status,note:cleanNote,at:new Date().toISOString()}]};
}
export function resolveIssue(issue, staffId, resolutionNote) {
  return recordProgress(issue,staffId,"Resolved",resolutionNote);
}
export function staffCanAccessIssue(staff  , issue) {
  return staff?.role === "staff" && staff.department === issue.department;
}
