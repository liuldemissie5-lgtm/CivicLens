import assert from "node:assert/strict";
import {
  communityRegressionChecks,
  searchAcrossIssues,
  isFollowingIssue,
  toggleFollowIssue,
  followedIssues,
  rankPopularIssues,
  canManageComment,
  communityRegressionSummary
} from "../sprints/sprint-3/Abraham/code/community-regression.js";

const issueA = {
  id: "CL-3001",
  title: "Dormitory power backup offline",
  category: "Electricity",
  location: "Dorm 4",
  description: "Generator failed during evening outage.",
  status: "In Progress",
  createdAt: "2026-12-21T08:00:00.000Z",
  supports: ["u-1"],
  followers: ["u-1"],
  comments: [{by: "u-1", text: "Happened twice this week", at: "2026-12-21T08:05:00.000Z"}]
};

const issueB = {
  id: "CL-3002",
  title: "Broken water pipe near Lab",
  category: "Water",
  location: "Science Lab",
  description: "Pipe leaking across walkway.",
  status: "Submitted",
  createdAt: "2026-12-21T09:00:00.000Z",
  supports: ["u-1", "u-2", "u-3"],
  followers: [],
  comments: []
};

const rejected = {
  id: "CL-3003",
  title: "Invalid report",
  category: "Other",
  location: "Unknown",
  description: "Test duplicate entry.",
  status: "Rejected",
  createdAt: "2026-12-21T10:00:00.000Z",
  supports: ["u-1", "u-2", "u-3", "u-4"],
  followers: [],
  comments: []
};

const checks = communityRegressionChecks(issueA, "u-1");
assert.equal(checks.supportIsIdempotent, true);
assert.equal(checks.followIsIdempotent, true);
assert.equal(checks.commentListIsArray, true);
assert.equal(checks.hasStableIssueId, true);

assert.equal(isFollowingIssue(issueA, "u-1"), true);
assert.equal(isFollowingIssue(issueB, "u-2"), false);

const followed = toggleFollowIssue(issueB, "u-2");
assert.equal(followed.following, true);
assert.deepEqual(followed.issue.followers, ["u-2"]);
assert.equal(issueB.followers.length, 0);

const unfollowed = toggleFollowIssue(followed.issue, "u-2");
assert.equal(unfollowed.following, false);
assert.equal(unfollowed.issue.followers.length, 0);

assert.throws(() => toggleFollowIssue(issueA, " "), /User ID/);
assert.throws(() => toggleFollowIssue(rejected, "u-1"), /Rejected/);

assert.deepEqual(followedIssues([issueA, followed.issue, rejected], "u-2").map(i => i.id), ["CL-3002"]);
assert.deepEqual(rankPopularIssues([issueA, issueB, rejected], 5).map(i => i.id), ["CL-3002", "CL-3001"]);
assert.equal(searchAcrossIssues([issueA, issueB], "pipe").length, 1);

assert.equal(canManageComment(issueA.comments[0], {id: "u-1", role: "student"}), true);
assert.equal(canManageComment(issueA.comments[0], {id: "u-2", role: "student"}), false);
assert.equal(canManageComment(issueA.comments[0], {id: "u-admin", role: "admin"}), true);

const summary = communityRegressionSummary([issueA, issueB], "u-check");
assert.equal(summary.total, 2);
assert.equal(summary.allSupportIdempotent, true);
assert.equal(summary.allFollowIdempotent, true);
assert.equal(summary.allCommentListsValid, true);
assert.equal(summary.allIdsStable, true);

console.log("CivicLens Sprint 3 community tests passed.");
