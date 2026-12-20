/** Sprint 2 – Abraham: community support, comments, visibility filters, and engagement ranking. */

export const MAX_COMMENT_LENGTH = 500;

/** Validate comment text and return trimmed message. */
export function validateCommentText(text) {
  const message = String(text || "").trim();
  if (!message) throw new Error("Comment cannot be empty.");
  if (message.length > MAX_COMMENT_LENGTH) {
    throw new Error(`Comment must be ${MAX_COMMENT_LENGTH} characters or fewer.`);
  }
  return message;
}

function assertCommunityEligible(issue, userId, actionLabel) {
  if (!String(userId || "").trim()) {
    throw new Error(`User ID is required to ${actionLabel}.`);
  }
  if (issue?.status === "Rejected") {
    throw new Error(`Rejected issues cannot receive community ${actionLabel}.`);
  }
}

/** Check whether a user has already supported an issue. */
export function hasUserSupported(issue, userId) {
  if (!userId) return false;
  return (issue?.supports || []).includes(userId);
}

/** Add idempotent community support for an eligible issue. */
export function supportIssue(issue, userId) {
  assertCommunityEligible(issue, userId, "support");
  const supports = new Set(issue.supports || []);
  supports.add(userId);
  return {...issue, supports: [...supports]};
}

/** Remove a user's community support from an issue. */
export function unsupportIssue(issue, userId) {
  if (!String(userId || "").trim()) {
    throw new Error("User ID is required to remove support.");
  }
  return {
    ...issue,
    supports: (issue?.supports || []).filter(id => id !== userId)
  };
}

/** Toggle support on/off for a user and report the resulting state. */
export function toggleIssueSupport(issue, userId) {
  if (hasUserSupported(issue, userId)) {
    return {issue: unsupportIssue(issue, userId), supported: false};
  }
  return {issue: supportIssue(issue, userId), supported: true};
}

/** Append a validated comment to an eligible issue. */
export function addIssueComment(issue, userId, text, at = new Date().toISOString()) {
  assertCommunityEligible(issue, userId, "comments");
  const message = validateCommentText(text);
  return {...issue, comments: [...(issue.comments || []), {by: userId, text: message, at}]};
}

function getAuthorizedComment(issue, commentIndex, actor, actionVerb) {
  const comments = issue?.comments || [];
  if (!Number.isInteger(commentIndex) || commentIndex < 0 || commentIndex >= comments.length) {
    throw new Error("Comment not found.");
  }
  const target = comments[commentIndex];
  const isOwner = Boolean(actor?.id) && target.by === actor.id;
  const isAdmin = actor?.role === "admin";
  if (!isOwner && !isAdmin) {
    throw new Error(`Only the comment author or an administrator may ${actionVerb} this comment.`);
  }
  return {comments, target};
}

/** Edit an existing comment by index as the author or an administrator. */
export function editIssueComment(issue, commentIndex, actor, nextText, at = new Date().toISOString()) {
  const {comments, target} = getAuthorizedComment(issue, commentIndex, actor, "edit");
  const message = validateCommentText(nextText);
  return {
    ...issue,
    comments: comments.map((c, idx) => (idx === commentIndex ? {...target, text: message, editedAt: at} : c))
  };
}

/** Delete an existing comment by index as the author or an administrator. */
export function deleteIssueComment(issue, commentIndex, actor) {
  const {comments} = getAuthorizedComment(issue, commentIndex, actor, "delete");
  return {
    ...issue,
    comments: comments.filter((_, idx) => idx !== commentIndex)
  };
}

/** Filter public community-visible issues (excluding Rejected) by query, category, and status. */
export function publicCommunityIssues(issues = [], {query = "", category = "All", status = "All"} = {}) {
  const q = String(query || "").trim().toLowerCase();
  return issues.filter(issue => {
    if (issue?.status === "Rejected") return false;
    const matchesText =
      !q ||
      [issue.id, issue.title, issue.category, issue.location, issue.description].some(v =>
        String(v || "").toLowerCase().includes(q)
      );
    const matchesCategory = category === "All" || issue.category === category;
    const matchesStatus = status === "All" || issue.status === status;
    return matchesText && matchesCategory && matchesStatus;
  });
}

/** Rank issues by support count, comment activity, and recency. */
export function popularIssues(issues = [], limit = 5, {includeRejected = false} = {}) {
  const pool = includeRejected ? [...issues] : issues.filter(issue => issue?.status !== "Rejected");
  return pool
    .sort((a, b) => {
      const supportDiff = (b.supports?.length || 0) - (a.supports?.length || 0);
      if (supportDiff !== 0) return supportDiff;
      const commentDiff = (b.comments?.length || 0) - (a.comments?.length || 0);
      if (commentDiff !== 0) return commentDiff;
      return String(b.createdAt || "").localeCompare(String(a.createdAt || ""));
    })
    .slice(0, Math.max(0, limit));
}

/** Summarize engagement totals and top category across community-visible issues. */
export function summarizeCommunityEngagement(issues = []) {
  const visible = publicCommunityIssues(issues);
  const categoryCounts = {};
  let totalSupports = 0;
  let totalComments = 0;

  for (const issue of visible) {
    totalSupports += issue.supports?.length || 0;
    totalComments += issue.comments?.length || 0;
    const cat = issue.category || "Other";
    categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
  }

  const topCategory =
    Object.entries(categoryCounts).sort((a, b) => b[1] - a[1])[0]?.[0] || null;
  const topIssue = popularIssues(visible, 1)[0] || null;

  return {
    publicIssues: visible.length,
    totalSupports,
    totalComments,
    topCategory,
    mostSupportedIssueId: topIssue?.id || null
  };
}
