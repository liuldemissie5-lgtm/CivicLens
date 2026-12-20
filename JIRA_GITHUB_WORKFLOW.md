# CivicLens Jira + GitHub workflow

## Important: what a Git push does (and does not do)
Pushing code to GitHub does not automatically create Jira epics, stories, tasks, bugs, assign people, or start sprints. Jira must first be connected to GitHub (or configured with an automation/app). This package provides a Jira-ready backlog, sprint plan, issue templates and traceability conventions. Import/create the Jira work items and configure the integration in Jira.

## Jira project
- Project: CivicLens
- Project key: CIV
- Repository: https://github.com/liuldemissie5-lgtm/CivicLens
- Team: Liul Demissie, Abraham, Ribkage
- Sprint dates (planned): Sprint 1 Dec 17–18, 2026; Sprint 2 Dec 19–20, 2026; Sprint 3 Dec 21–22, 2026.

## Recommended hierarchy
Epic -> Story -> Task / Bug / Test task.
Use a Story for a user-visible capability. Use Tasks for implementation, documentation, integration and deployment work. Use Bugs for defects. Use test tasks for verification and acceptance testing. Link implementation tasks and bugs to their parent story/epic using Jira issue links or parent fields supported by your project type.

## Suggested team ownership
- Liul Demissie: Student Reporting and Administration.
- Abraham: Issue Tracking and Community Engagement.
- Ribkage: Department Management.
These are suggested ownership assignments based on the agreed team split. Select the actual Jira users when assigning; do not use display names as account IDs in CSV imports unless Jira accepts them.

## Sprint plan
- Sprint 1 (Dec 17–18): Student reporting foundation and administration foundation.
- Sprint 2 (Dec 19–20): Issue tracking and department management.
- Sprint 3 (Dec 21–22): Community engagement, integration, testing, bug fixing, documentation and demonstration.

## Branch and commit convention
Branch names:
- `feature/CIV-<issue-key>-short-description`
- `bugfix/CIV-<issue-key>-short-description`
- `test/CIV-<issue-key>-short-description`

Commit examples:
- `CIV-12 implement student issue submission`
- `CIV-28 fix department status update`
- `CIV-40 add student reporting acceptance tests`

Mentioning a Jira issue key in a commit or branch can create a development link only after the Jira-GitHub integration is configured. It does not create the Jira issue.

## Pull request convention
PR title: `CIV-<issue-key>: short description`
PR description should include:
- Jira issue: `CIV-<issue-key>`
- What changed
- How it was tested
- Screenshots where relevant
- Known limitations
Do not merge without review and passing checks.

## Configure Jira ↔ GitHub
1. In Jira, open Apps / Manage apps (or the Jira GitHub integration page available to your site).
2. Install/connect the official GitHub for Jira integration if available to your site.
3. Authorize the GitHub account and select the CivicLens repository.
4. Use Jira issue keys in branch names, commit messages and PR titles.
5. Verify a test commit/PR appears in the Jira issue's Development panel.
6. Keep Jira sprint, assignee, epic/story/task/bug and workflow status management in Jira. GitHub is for code, branches, commits, PRs and CI.

## Import backlog
Use `jira/CIVICLENS_JIRA_BACKLOG.csv` as a starting import file. Jira CSV import screens and supported columns differ by project type. Map issue type, summary, description, epic name/link, labels, priority and sprint fields where offered. Assignees are deliberately listed as suggested owners in descriptions; select real Jira accounts during import or assign manually. Do not guess account IDs.
