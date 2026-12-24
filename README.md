# CivicLens — DBU Campus Issue Reporting and Tracking System

CivicLens is a browser-based academic prototype for Debre Berhan University (DBU) campus issue reporting, tracking, department routing, notifications, and community engagement.

**Live Deployment:** https://civiclens-black-five.vercel.app/

## Team & Module Ownership

| Member | Primary Modules |
|---|---|
| Liul Demissie | Student Reporting & Administration (`sprints/sprint-1..3/Liul_Demissie/code/`) |
| Abraham | Issue Tracking, Notifications & Community Engagement (`sprints/sprint-1..3/Abraham/code/`) |
| Ribkage | Department Setup, Management & Resolution Regression (`sprints/sprint-1..3/Ribkage/code/`) |

See [CODE_OWNERSHIP_MAP.md](sprints/CODE_OWNERSHIP_MAP.md) and [TEAM_ASSIGNMENT_MATRIX.md](sprints/TEAM_ASSIGNMENT_MATRIX.md) for full Sprint 1–3 breakdowns.

## Features
- **Student:** Register/sign in, submit campus issues with validation, track own reports, support/follow public issues, sort community board (**Most supported**, **Most discussed**, **Newest first**), post/edit/delete own comments, receive & manage notifications.
- **Administrator:** View campus overview and department workload, filter/search all reports, assign departments, update statuses/progress notes, moderate comments, and manage user roles (with last-admin protection).
- **Department Staff:** View department-scoped queue, update issue status and progress notes, and receive assignment/comment notifications.
- **Tracking & Progress:** Search and filter by status/category, 5-step progress indicator, chronological status/progress history timeline with **Oldest first / Newest first** sort.

## Run Locally
1. Clone the repository: `git clone https://github.com/liuldemissie5-lgtm/CivicLens.git`
2. Open `CivicLens/index.html` with Live Server or directly in a browser.
3. Reset demo data in DevTools Console if needed:
   ```js
   localStorage.removeItem('civiclens_complete_v2'); location.reload();
   ```

## Demo Accounts (Seeded Automatically)
| Actor | Email | Password |
|---|---|---|
| Administrator | `admin@civiclens.demo` | `AdminDemo@123` |
| Student | `student@civiclens.demo` | `StudentDemo@123` |
| Department Staff | `staff@civiclens.demo` | `StaffDemo@123` |

## Testing & CI/CD
Run all syntax checks and automated Node tests (Node.js 22+):
```bash
npm run check
```
Individual scripts:
- `npm run test:modules` — Cross-sprint smoke and negative tests (`tests/module-smoke-tests.mjs`)
- `npm run test:tracking` — Sprint 1 `issue-tracking.js` unit tests
- `npm run test:community` — Sprint 2 `community-engagement.js` unit tests
- `npm run test:regression` — Sprint 3 `community-regression.js` unit tests

Manual QA acceptance steps are documented in [tests/MANUAL_TEST_CHECKLIST.md](tests/MANUAL_TEST_CHECKLIST.md).

GitHub Actions (`.github/workflows/ci.yml`) automatically syntax-checks all `.js`/`.mjs` files and runs `npm run check` on every push and Pull Request to `main`, sprint branches, `feature/**`, and `fix/**`. Vercel deploys `main` automatically to https://civiclens-black-five.vercel.app/.

## Workflow & Documentation
- [GITHUB_TEAM_WORKFLOW.md](GITHUB_TEAM_WORKFLOW.md) — Branching and Pull Request guide
- [JIRA_GITHUB_WORKFLOW.md](JIRA_GITHUB_WORKFLOW.md) — Jira + GitHub conventions
- `docs/sprints/` — Sprint 1–3 plans
- `docs/project-documentation/` — Updated project documentation (PDF/DOCX)

## Known Limitations
This is an academic front-end prototype, not a production service. Data and demo passwords are stored in browser `localStorage` (`civiclens_complete_v2`) with no backend server, shared database, password hashing, server-enforced RBAC, HTTPS API, email delivery, or actual server file upload (evidence stores the selected filename only). Do not enter real passwords or sensitive personal information.
