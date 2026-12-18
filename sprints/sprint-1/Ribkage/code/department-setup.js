/** Sprint 1 – Ribkage: department routing and staff queue helpers. */
export function assignIssueToDepartment(issue, department, assignedBy, assignedTo = "") {
  if (!String(department || "").trim()) throw new Error("Choose a department before assigning.");
  return {...issue, department: String(department).trim(), assignedTo,
    status: "Assigned", assignment: {department: String(department).trim(), assignedBy, assignedAt: new Date().toISOString()}};
}
export function issuesForDepartment(issues, department) {
  return issues.filter(issue => issue.department === department && !["Resolved","Rejected"].includes(issue.status));
}
export function departmentWorkload(issues) {
  return issues.reduce((counts, issue) => {
    const key = issue.department || "Unassigned";
    counts[key] = (counts[key] || 0) + 1;
    return counts;
  }, {});
}
