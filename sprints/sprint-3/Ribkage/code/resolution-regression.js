/** Sprint 3 – Ribkage: resolution and role-scope regression helpers. */
export function resolutionIsComplete(issue) {
  return issue.status === "Resolved" && (issue.progress || []).some(p => p.status === "Resolved" && String(p.note || "").trim());
}
export function departmentScopeRegression(staff, issues) {
  const visible = issues.filter(i => i.department === staff.department);
  const leaked = issues.filter(i => i.department !== staff.department && visible.includes(i));
  return {visibleCount:visible.length, crossDepartmentLeak:leaked.length > 0};
}
export function finalIssueAudit(issues) {
  return {total:issues.length,resolved:issues.filter(i=>i.status==="Resolved").length,
    rejected:issues.filter(i=>i.status==="Rejected").length,
    withoutDepartment:issues.filter(i=>!i.department).length};
}
