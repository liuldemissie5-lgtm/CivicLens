import assert from "node:assert/strict";
import {
  MAX_COMMENT_LENGTH,
  validateCommentText,
  hasUserSupported,
  supportIssue,
  unsupportIssue,
  toggleIssueSupport,
  addIssueComment,
  editIssueComment,
  deleteIssueComment,
  publicCommunityIssues,
  popularIssues,
  summarizeCommunityEngagement
} from "../sprints/sprint-2/Abraham/code/community-engagement.js";

const baseIssue = {
  id: "CL-2001",
  title: "Broken water fountain",
  category: "Water",
  location: "Block C",
  description: "Water fountain near entrance has low pressure.",
  status: "Submitted",
  createdAt: "2026-12-20T09:00:00.000Z",
  supports: [],
  comments: []
};

const secondIssue = {
  id: "CL-2002",
  title: "Library Wi-Fi outage",
  category: "Internet",
  location: "Main Library",
  description: "Wi-Fi drops on the second floor.",
  status: "In Progress",
  createdAt: "2026-12-20T10:00:00.000Z",
  supports: ["u-1"],
  comments: [{by: "u-1", text: "Happening all morning", at: "2026-12-20T10:05:00.000Z"}]
};

const rejectedIssue = {
  id: "CL-2003",
  title: "Duplicate spam report",
  category: "Other",
  location: "Main Gate",
  description: "Test duplicate entry.",
  status: "Rejected",
  createdAt: "2026-12-20T11:00:00.000Z",
  supports: ["u-1", "u-2", "u-3"],
  comments: []
};

assert.equal(MAX_COMMENT_LENGTH, 500);
assert.equal(validateCommentText("  Useful update  "), "Useful update");
assert.throws(() => validateCommentText("   "), /empty/);
assert.throws(() => validateCommentText("x".repeat(501)), /500/);

assert.equal(hasUserSupported(baseIssue, "u-1"), false);
const supportedOnce = supportIssue(baseIssue, "u-1");
const supportedTwice = supportIssue(supportedOnce, "u-1");
assert.equal(hasUserSupported(supportedTwice, "u-1"), true);
assert.equal(supportedTwice.supports.length, 1);
assert.equal(baseIssue.supports.length, 0);

const toggledOff = toggleIssueSupport(supportedTwice, "u-1");
assert.equal(toggledOff.supported, false);
assert.equal(toggledOff.issue.supports.length, 0);

const toggledOn = toggleIssueSupport(toggledOff.issue, "u-2");
assert.equal(toggledOn.supported, true);
assert.deepEqual(toggledOn.issue.supports, ["u-2"]);

assert.equal(unsupportIssue(toggledOn.issue, "u-2").supports.length, 0);
assert.throws(() => supportIssue(baseIssue, " "), /User ID/);
assert.throws(() => supportIssue(rejectedIssue, "u-1"), /Rejected/);

const withComment = addIssueComment(baseIssue, "u-1", "  Need water access fixed.  ", "2026-12-20T09:10:00.000Z");
assert.equal(withComment.comments.length, 1);
assert.equal(withComment.comments[0].text, "Need water access fixed.");
assert.throws(() => addIssueComment(rejectedIssue, "u-1", "Hello"), /Rejected/);
assert.throws(() => addIssueComment(baseIssue, "", "Hello"), /User ID/);

const editedByAuthor = editIssueComment(
  withComment,
  0,
  {id: "u-1", role: "student"},
  "Updated: water tap still leaking.",
  "2026-12-20T09:15:00.000Z"
);
assert.equal(editedByAuthor.comments[0].text, "Updated: water tap still leaking.");
assert.equal(editedByAuthor.comments[0].editedAt, "2026-12-20T09:15:00.000Z");
assert.throws(
  () => editIssueComment(editedByAuthor, 0, {id: "u-other", role: "student"}, "Hijack"),
  /comment author or an administrator/
);

const deletedByAdmin = deleteIssueComment(editedByAuthor, 0, {id: "u-admin", role: "admin"});
assert.equal(deletedByAdmin.comments.length, 0);
assert.throws(() => deleteIssueComment(deletedByAdmin, 0, {id: "u-admin", role: "admin"}), /not found/);

const all = [supportedOnce, secondIssue, rejectedIssue];
assert.equal(publicCommunityIssues(all).length, 2);
assert.equal(publicCommunityIssues(all, {query: "library", category: "Internet"}).length, 1);
assert.equal(publicCommunityIssues(all, {status: "In Progress"}).length, 1);
assert.deepEqual(popularIssues(all, 5).map(i => i.id), ["CL-2002", "CL-2001"]);
assert.equal(popularIssues(all, 1, {includeRejected: true})[0].id, "CL-2003");

const summary = summarizeCommunityEngagement(all);
assert.equal(summary.publicIssues, 2);
assert.equal(summary.totalSupports, 2);
assert.equal(summary.totalComments, 1);
assert.equal(summary.mostSupportedIssueId, "CL-2002");

console.log("CivicLens Sprint 2 community engagement tests passed.");
