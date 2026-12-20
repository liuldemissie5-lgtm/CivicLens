/** Sprint 2 – Abraham: community support, comments and popular issue ranking. */
export function supportIssue(issue, userId) {
  const supports = new Set(issue.supports || []);
  supports.add(userId);
  return {...issue, supports:[...supports]};
}
export function addIssueComment(issue, userId, text, at = new Date().toISOString()) {
  const message = String(text || "").trim();
  if (!message) throw new Error("Comment cannot be empty.");
  if (message.length > 500) throw new Error("Comment must be 500 characters or fewer.");
  return {...issue, comments:[...(issue.comments || []), {by:userId,text:message,at}]};
}
export function popularIssues(issues, limit = 5) {
  return [...issues].sort((a,b) => (b.supports?.length || 0) - (a.supports?.length || 0)).slice(0,limit);
}
