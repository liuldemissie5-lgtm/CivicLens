# CivicLens Jira Traceability

Project key: **CIV** · Institution: Debre Berhan University

This implementation follows the five Epic structure and team split discussed in the project planning conversation. It deliberately does not invent Jira issue keys. Add the real CIV- issue key beside each item after exporting or viewing the Jira issue.

## Epics and Stories

| Epic | Existing planned Stories | Application area |
|---|---|---|
| Student Reporting Module | Submit Campus Issue; View My Submitted Reports; View Report Details; Edit Submitted Report | `report`, `mine`, issue detail |
| Issue Tracking Module | Track Issue Status; View Issue Progress; Search and Filter Issues; Receive Issue Notifications | status timeline/search (notification delivery requires backend) |
| Community Engagement | Support Existing Issues; Comment on Issues; View Popular Issues; Follow Issue Updates | community, comments, support |
| Administration Module | View Admin Dashboard; Review Submitted Issues; Approve or Reject Issues; Assign Issues to Departments; Manage User Accounts | overview, review, approvals |
| Department Management Module | Manage Departments; View Assigned Issues; Update Issue Status; Add Resolution Notes; Upload Resolution Evidence | departments, assigned issues, resolution |

Total planned Stories: **22**. Keep the existing Jira items; do not recreate duplicates.

## Registration and Sign In

Registration and Sign In are included as foundational acceptance criteria under Student Reporting and Administration. They were not added as a sixth Epic. Student self-registration creates a pending account. Only an administrator can approve it. Staff/admin accounts should be provisioned by an authorized administrator.

## Team ownership

| Member | Planned ownership |
|---|---|
| Liul | Student Reporting and Administration |
| Abraham | Issue Tracking and Community Engagement |
| Ribkage | Department Management |

## Sprint plan

| Sprint | Dates | Focus |
|---|---|---|
| Sprint 1 | 17–18 Dec 2026 | Core reporting workflow |
| Sprint 2 | 19–20 Dec 2026 | Tracking and department operations |
| Sprint 3 | 21–22 Dec 2026 | Community engagement and finalization |

## Existing Bug and testing work

Preserve the seven existing Bug work items and link each to the module and regression test that verifies its fix. Preserve the eight planned Tasks:
1. Perform Student Module Testing — Liul
2. Perform Issue Tracking Module Testing — Abraham
3. Perform Community Engagement Testing — Abraham
4. Perform Administration Module Testing — Liul
5. Perform Department Management Testing — Ribkage
6. Perform System Integration Testing — Liul
7. Prepare Final Project Documentation — Liul
8. Prepare and Submit Final CivicLens Project — Liul

## Suggested Git convention

- Branch: `feature/CIV-123-student-registration`
- Commit: `CIV-123: add student registration form`
- Pull request title: `CIV-123 Student registration workflow`

Replace `CIV-123` with the actual key from Jira. Never guess issue keys.
