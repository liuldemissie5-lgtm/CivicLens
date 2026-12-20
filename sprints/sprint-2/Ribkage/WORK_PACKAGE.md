# Department Management

**Assigned team member:** Ribkage
**Sprint:** Sprint 2

## Assigned work

| Jira reference (planning ID) | Work item | Shared implementation/test files |
|---|---|---|
| `CIV-S2-06` | Verify department-scoped work queue | `assets/app.js; tests/MANUAL_TEST_CHECKLIST.md` |
| `CIV-S2-07` | Improve status/progress update workflow | `assets/app.js; assets/style.css` |
| `CIV-S2-08` | Verify resolution notes and evidence UI behavior | `assets/app.js; tests/MANUAL_TEST_CHECKLIST.md` |

## Git workflow

1. Confirm the real Jira issue key and assign it to the named member in Jira.
2. Create a feature branch from the agreed sprint branch.
3. Work in the shared implementation paths listed above; do not create duplicate copies of the app.
4. Run the checks in `tests/MANUAL_TEST_CHECKLIST.md`.
5. Commit and push the branch, then open a pull request for review.

## Important

This file is a team work-assignment package. The runnable prototype remains integrated in the shared `index.html`, `assets/`, and `tests/` files. The planning IDs above are local planning references, not confirmed Jira issue keys.
The project uses browser LocalStorage and is a prototype, not a secure production deployment.
