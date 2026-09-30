# Repository workflow

- Before editing code, state the intended files and behavior changes. An explicit implementation request or approved plan authorizes changes within that scope. If another change becomes necessary, explain the exact change and its effect, then ask the user before making it. Do not add unrelated copy changes, refactors, removals, or UI changes while implementing a requested feature. Review the diff for unintended changes before committing.
- Maintain `Main App` and `../Extras/html/talk-to-jesus-mvp.html` in parallel as matching versions of the same product. When changing features, user-facing copy, main layouts, or interactions, update both in the same task so they stay aligned. Preserve platform-specific safe areas and native behavior; disclose any feature that cannot match rather than silently allowing differences. The HTML lives outside this Git repository, so edit it locally and report that boundary when committing app changes.
- Follow the commit and pull request rules in `Agents/comit.md` for all work in this repository.
- Update `Agents/comit.md` in every commit with a concise summary of the changes and validation performed.
- Commit and push changes to a working branch through a pull request; never push changes directly to `main` or `master`. The current update branch is `updates`, with a pull request titled `Updates`.
- For small changes, add focused commits to the open `Updates` PR. If it has been merged or closed, start a fresh branch from current main and open a new PR titled `Updates`.
- For major updates, create a dedicated feature branch and a new pull request with a descriptive title. Never merge a PR or push to `main` or `master`; the user reviews and performs merges. Never force-push.
- Check syntax as appropriate. Do not repeatedly run visual checks; the user will inspect the app and report errors.
