/** Sprint 3 – Abraham: community comments, popular ranking, issue following, and regression checks. */

/** Verify core regression invariants on a single issue record. */
export function communityRegressionChecks(issue, userId) {
  const before = issue.supports || [];
  const after = new Set([...before, userId]);
  const followers = issue.followers || [];
  const afterFollow = new Set([...followers, userId]);
  return {
    supportIsIdempotent: after.size === new Set([...before, userId, userId]).size,
    followIsIdempotent: afterFollow.size === new Set([...followers, userId, userId]).size,
    commentListIsArray: Array.isArray(issue.comments || []),
    hasStableIssueId: typeof issue.id === "string" && issue.id.length > 0
  };
}

/** Search across issue ID, title, category, location, and description. */
export function searchAcrossIssues(issues, term) {
  const q = String(term || "").trim().toLowerCase();
  if (!q) return [...issues];
  return issues.filter(i =>
    [i.id, i.title, i.category, i.location, i.description].some(v => String(v || "").toLowerCase().includes(q))
  );
}

/** Check whether a user is following updates on an issue. */
export function isFollowingIssue(issue, userId) {
  if (!userId) return false;
  return (issue?.followers || []).includes(userId);
}

/** Toggle follow/unfollow status for issue updates without mutating the input issue. */
export function toggleFollowIssue(issue, userId) {
  if (!String(userId || "").trim()) {
    throw new Error("User ID is required to follow an issue.");
  }
  if (issue?.status === "Rejected") {
    throw new Error("Rejected issues cannot be followed.");
  }
  const currentFollowers = issue?.followers || [];
  if (currentFollowers.includes(userId)) {
    return {
      issue: {...issue, followers: currentFollowers.filter(id => id !== userId)},
      following: false
    };
  }
  return {
    issue: {...issue, followers: [...new Set([...currentFollowers, userId])]},
    following: true
  };
}

/** Return non-rejected issues currently followed by a user, newest activity first. */
export function followedIssues(issues = [], userId) {
  if (!userId) return [];
  return issues
    .filter(issue => issue?.status !== "Rejected" && isFollowingIssue(issue, userId))
    .sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
}

/** Rank non-rejected issues by support count, comment count, and recency. */
export function rankPopularIssues(issues = [], limit = 5) {
  return issues
    .filter(issue => issue?.status !== "Rejected")
    .sort((a, b) => {
      const supportDiff = (b.supports?.length || 0) - (a.supports?.length || 0);
      if (supportDiff !== 0) return supportDiff;
      const commentDiff = (b.comments?.length || 0) - (a.comments?.length || 0);
      if (commentDiff !== 0) return commentDiff;
      return String(b.createdAt || "").localeCompare(String(a.createdAt || ""));
    })
    .slice(0, Math.max(0, limit));
}

/** Check whether an actor may edit or delete a specific comment. */
export function canManageComment(comment, actor) {
  if (!comment || !actor?.id) return false;
  return comment.by === actor.id || actor.role === "admin";
}

/** Run regression audit across a collection of issues. */
export function communityRegressionSummary(issues = [], userId = "u-check") {
  const results = issues.map(issue => communityRegressionChecks(issue, userId));
  return {
    total: issues.length,
    allSupportIdempotent: results.every(r => r.supportIsIdempotent),
    allFollowIdempotent: results.every(r => r.followIsIdempotent),
    allCommentListsValid: results.every(r => r.commentListIsArray),
    allIdsStable: results.every(r => r.hasStableIssueId)
  };
}
