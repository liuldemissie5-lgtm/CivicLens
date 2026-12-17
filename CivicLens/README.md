# CivicLens — DBU Campus Issue Reporting & Tracking

**Tagline:** See the Issue. Report the Problem. Track the Change.

This ZIP contains a Jira-aligned frontend academic prototype with registration/sign-in screens, role-based demo dashboards, issue reporting, community interactions, admin review, department assignment, browser automation, CI, and GitHub Pages deployment configuration.

## Run on Windows (PowerShell)

Install Node.js LTS, then open this folder in VS Code Terminal:

```powershell
npm install
npx playwright install chromium
npm start
```

Open `http://localhost:4173`.

Run automated tests:

```powershell
npm test
npm run test:headed
npm run test:ui
npm run lint
```

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Student | student@dbu.edu.et | Student123! |
| Administrator | admin@dbu.edu.et | Admin123! |
| Department Staff | staff@dbu.edu.et | Staff123! |

These are demonstration credentials only. Do not reuse them for real accounts.

## Included modules

1. Student registration (pending approval) and sign in/sign out.
2. Student issue submission and personal reports.
3. Issue search and status visibility.
4. Community issue list, support counts, and comments.
5. Administrator review, status changes, department assignment, and student approvals.
6. Department management and department staff issue updates/resolution notes.

## Jira alignment

See `JIRA_TRACEABILITY.md`. The application follows the five existing CIV Epics, 22 planned Stories, the three-member ownership split, the seven existing Bugs, and eight testing/finalization Tasks. Actual Jira issue keys are intentionally not fabricated.

## GitHub

For an existing connected repository:

```powershell
git add .
git commit -m "CIV: align CivicLens prototype with Jira modules"
git push
```

CI runs on pushes and pull requests. Deployment workflow publishes the static site from `main`. In GitHub, open **Settings → Pages → Build and deployment → Source: GitHub Actions**.

## Important limitations — read before presenting

This is a **frontend academic prototype**, not a secure production university system.

- Demo credentials and passwords are stored in browser LocalStorage. This is deliberately not suitable for real users.
- Registration does not send verification email; approval is simulated in the browser.
- Browser-local data is not shared across devices or users.
- Role checks in JavaScript are not server-side authorization.
- Photo evidence, secure uploads, real notifications, audit trails, and password reset need backend services.
- Before real deployment, implement a backend API, relational database, password hashing (e.g. BCrypt/Argon2), secure sessions or tokens, server-side RBAC, email verification, validation, rate limiting, file scanning/storage, backups, and HTTPS.
- Bootstrap is loaded from a CDN, so the UI needs internet access for that stylesheet.

Do not enter real student personal information or real passwords into this demo.
