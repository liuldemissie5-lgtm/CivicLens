/** Sprint 3 – Liul Demissie: cross-module data validation for final integration. */
export function validateIssueRecord(issue) {
  const required = ["id","title","category","location","description","createdBy","createdAt","status"];
  const missing = required.filter(k => !issue || issue[k] === undefined || issue[k] === null || issue[k] === "");
  return {valid: missing.length === 0, missing};
}
export function validateUserRole(user) {
  return Boolean(user && ["student","staff","admin"].includes(user.role) && user.email);
}
export function integrationSummary({users=[],issues=[]}) {
  return {users:users.length,issues:issues.length,invalidUsers:users.filter(u=>!validateUserRole(u)).length,
    invalidIssues:issues.filter(i=>!validateIssueRecord(i).valid).length};
}
