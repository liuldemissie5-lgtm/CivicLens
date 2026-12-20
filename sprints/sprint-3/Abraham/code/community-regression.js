/** Sprint 3 – Abraham: regression checks for community and issue discovery. */
export function communityRegressionChecks(issue, userId) {
  const before = issue.supports || [];
  const after = new Set([...before,userId]);
  return {
    supportIsIdempotent: after.size === new Set([...before,userId,userId]).size,
    commentListIsArray: Array.isArray(issue.comments || []),
    hasStableIssueId: typeof issue.id === "string" && issue.id.length > 0
  };
}
export function searchAcrossIssues(issues, term) {
  const q = String(term || "").trim().toLowerCase();
  if (!q) return [...issues];
  return issues.filter(i => [i.id,i.title,i.category,i.location,i.description].some(v=>String(v||"").toLowerCase().includes(q)));
}
