# GitHub workflow for the three-person team

## One-time setup by repository owner
1. Open the CivicLens GitHub repository.
2. Go to **Settings → Collaborators** and invite Abraham and Ribkage using their GitHub usernames.
3. Agree on a base branch (for example `sprint-1`) and protect it if required.
4. Each member accepts the invitation before pushing.

## Per-member workflow
Run these commands from the repository root. Replace `sprint-1` and the branch name to match the current sprint and assigned work.

```powershell
git switch sprint-1
git pull origin sprint-1
git switch -c feature/your-name-short-task
# edit the shared files listed in your WORK_PACKAGE.md
git status
git add .
git commit -m "CIV: describe your completed task"
git push -u origin feature/your-name-short-task
```

Then open a Pull Request on GitHub:
- **Base:** `sprint-1`
- **Compare:** your feature branch
- Add the related real Jira issue key in the PR title or description.
- Request review from another team member.
- Merge only after review and checks pass.

Do not have two members independently overwrite the same file at the same time. Agree on ownership or coordinate changes through small pull requests.
