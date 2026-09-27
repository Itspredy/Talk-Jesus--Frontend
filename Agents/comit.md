# Commit log and workflow rules

## Rules

- Update this file whenever making a commit, in the same commit as the changes. Add the newest entry first.
- Each entry must include the commit title, a short summary, and the validation performed. Include a commit hash or PR link when already available; use the exact title for the current commit because its hash does not exist yet.
- Major updates (new features, substantial redesigns, architecture changes, or broad refactors): create a dedicated feature branch and a new PR with a clear summary and validation notes. Leave merging to the user unless explicitly instructed otherwise.
- Small changes (focused fixes, spacing adjustments, text edits, or documentation): make a small, focused commit on the existing working branch without requiring a new PR. Preserve remote history and never force-push.
- Describe the actual updates in commit messages. Exclude secrets, local environment files, dependencies, and generated builds.
- Respect the user's verification preference: check syntax as appropriate; the user checks phone appearance and reports errors.

## History

### Require reading the commit log before GitHub commits — 2026-09-27

- Added an explicit instruction in `Agents/AGENTS.md` to read this file before committing or pushing to GitHub and update the history in the same commit.
- Validation: documentation-only change; no app code changed.

### Add commit log and contribution workflow rules — 2026-09-27

- Added this log and repository instructions for future commits.
- Established new PRs for major updates and small commits for minor changes.
- Validation: documentation-only change; no app code changed.

### 06d08f9 — Preserve GitHub main history when importing Main App

- Joined the existing GitHub history with the local app history without overwriting remote commits.
- Validation: Git merge and push to main succeeded.

### 79c6d98 — Add Talk to Jesus app and improve Home layout

- Uploaded the current Main App Expo frontend, assets, configuration, and project documentation.
- Removed Home's cream strip by extending the sky behind the status bar while keeping controls below it.
- Kept the menu, bell, greeting, headline, and description fixed; only the lower cards scroll, with overscroll disabled.
- Replaced the forced spacer with flexible space and reserved navigation clearance plus a 12px gap so the full verse card can fit at launch.
- Validation: TypeScript checks passed after the Home changes. Phone appearance is for the user to verify.

### d329cb1 — Delete README.md

- Existing GitHub repository history: removed its README.
- Validation: historical commit; no checks rerun.

### 26830b4 / e772c16 — Initial commit

- Original GitHub repository and local Expo starter histories, respectively.
- Validation: historical commits; no checks rerun.
