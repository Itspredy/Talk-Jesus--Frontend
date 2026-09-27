# Repository workflow

- Follow the commit and pull request rules in `Agents/comit.md` for all work in this repository.
- Update `Agents/comit.md` in every commit with a concise summary of the changes and validation performed.
- Commit and push changes to a working branch through a pull request; never push changes directly to `main` or `master`. The current update branch is `updates`, with a pull request titled `Updates`.
- For small changes, add focused commits to the open `Updates` PR. If it has been merged or closed, start a fresh branch from current main and open a new PR titled `Updates`.
- For major updates, create a dedicated feature branch and a new pull request with a descriptive title. Do not merge any PR without the user's explicit instruction. Never force-push.
- Check syntax as appropriate. Do not repeatedly run visual checks; the user will inspect the app and report errors.
