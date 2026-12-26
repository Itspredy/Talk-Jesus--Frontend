# Commit log and workflow rules

## Rules

- Update this file whenever making a commit, in the same commit as the changes. Add the newest entry first.
- Every commit and PR must have a complete, concrete summary in this log: what was added or updated, what was fixed, the resulting behavior, affected screens/files, and validation performed or still pending. Include commit hashes and PR links when available; use the exact title for the current commit because its hash does not exist yet. Scale detail to the change, but never use a generic summary such as "Updates" without explaining the work.
- Keep the GitHub PR description current whenever adding commits. Summarize all changes in that PR, including fixes and validation, so reviewers can understand the complete result. Commit message bodies must also describe the actual changes. When explicitly authorized to merge, use a descriptive merge summary instead of only the default "Merge pull request" text.
- Major updates (new features, substantial redesigns, architecture changes, or broad refactors): create a dedicated feature branch and a new PR with a clear summary and validation notes. Leave merging to the user unless explicitly instructed otherwise.
- All changes must be committed and pushed to a working branch through a PR. Never push directly to `main` or `master`, and never force-push. Leave merging to the user unless explicitly instructed otherwise.
- Small changes (focused fixes, spacing adjustments, text edits, or documentation): add small, focused commits to the open PR titled `Updates` on the `updates` branch. If that PR is merged or closed, start a fresh branch from current main (use `updates-2`, `updates-3`, etc. if needed) and open a new PR titled `Updates`.
- Describe the actual updates in commit messages. Exclude secrets, local environment files, dependencies, and generated builds.
- Respect the user's verification preference: check syntax as appropriate; the user checks phone appearance and reports errors.

## History

### Rename the local deletion action in Settings — 2026-10-16

- Changed the red Settings button label to “Delete your account” and simplified its confirmation to “Are you sure?”. The deletion flow, onboarding restart, backend, and subscription behavior are unchanged.
- The browser preview has no corresponding account-deletion button to rename. Validation: `bunx tsc --noEmit` passed in the main checkout; the owner will check appearance on iPhone.

### Remove the legacy onboarding entry screen — 2026-10-15

- Removed `src/app/Screens/onboarding-legacy.tsx` at the owner's request. The normal `Screens/Onboarding` entry and its 17 numbered screens remain; previously saved links to the removed compatibility route are no longer supported.
- The separate local draft native-link rewrite is excluded from this PR because it points to the removed route. No paywall, purchase, Restore, or HTML preview behavior was changed.
- Validation: `bunx tsc --noEmit` and `bunx expo lint` passed. The owner will check navigation in the signed iPhone build; no device behavior or release is claimed from these checks.

### Remove the on-device guest database during profile deletion — 2026-10-15

- The confirmed Delete guest profile action now removes the app-owned temporary export, closes and deletes the SQLite database, clears the in-memory chat session and saved App Attest key reference, then restarts onboarding with a fresh local profile. A failed cleanup reports an error instead of claiming full deletion.
- The separate Clear local conversations action remains unchanged. Apple billing and the RevenueCat customer record remain outside this on-device scope.
- Validation: `npx tsc --noEmit` passed; the owner will check deletion and restart on a signed iPhone. No device behavior or remote customer deletion is claimed from this source check.

### Delete local guest profile and restart onboarding — 2026-10-15

- Added a confirmed Settings action that clears locally saved conversations, drafts, responses, onboarding answers, preferences, AI-sharing consent, and the app-owned temporary export, then returns to the first onboarding screen. The existing Clear local conversations action still keeps onboarding completed.
- Invalidated in-flight replies through the existing store reset, cleared the in-memory chat session and saved App Attest key reference, and updated Settings copy to distinguish local guest data from Apple billing and the anonymous RevenueCat purchase record. The RevenueCat record is deliberately retained for this MVP scope.
- Validation: `npx tsc --noEmit` passed. A signed iPhone check of deletion, onboarding restart, active subscription, and Restore remains with the owner; no backend deployment or PR merge was performed.

### Fix Windows onboarding route generation — 2026-10-15

- Renamed the legacy `Screens/onboarding` compatibility screen to `Screens/onboarding-legacy` and added an Expo Router redirect from its old path. This removes the case-only collision with the numbered `Screens/Onboarding/` directory while retaining links created by earlier builds.
- Updated the root onboarding guard and status bar handling for the renamed compatibility route. No onboarding screen copy or layout changed; the HTML demo does not need a parallel edit.
- Validation: regenerated Expo Router types, TypeScript `--noEmit` and Expo lint passed. A signed iPhone deep-link check remains for the owner before release. This PR is for owner review; no merge or release was performed.

### Extra all the fixxes — 2026-10-14

- Added persisted, versioned AI-sharing consent before the first paid chat send. The dialog names Cloudflare, Groq, recent context, the anonymous purchase identifier, and AI limitations; declining keeps the draft unsent. Settings can withdraw permission and block later sends or retries. Chat now offers a selected-reply report through the existing support email after explicit confirmation.
- Added subscription checks at launch, foreground return, customer-info updates, and paid sends. Expired or revoked access blocks new replies while preserving local conversations, Settings, Restore, and renewal. Added a signed App Attest session client for the backend's new authenticated chat protocol and rejected mock replies in release builds. The earlier unmerged embedded-paywall Restore-control change from PR #13 is included in this branch.
- Removed the premature onboarding notification permission request, repaired SQLite initialization retry and the legacy onboarding Retry action, and cleaned up only the app-owned temporary export after sharing, at startup, and when clearing local data. Set the production API URL and added a production build guard against staging or local endpoints; refreshed subscription setup documentation.
- Updated the separate local HTML preview, privacy/support pages, and audit reports for consent, reporting, and the implemented behavior. These files are outside this Git repository and are not part of the frontend PR.
- Validation: consolidated syntax, lint, type, backend tests, Worker bundle, and frontend API tests are recorded in the PR description. Signed iPhone App Attest, StoreKit/RevenueCat, deployed Worker with D1/secrets, live Groq, and App Review remain release checks. This PR is for owner review; no merge or deployment was performed.

### Record direct-paywall follow-up PR handoff — 2026-10-09

- Linked implementation `7c301f6` and [PR #13 — Use the embedded paywall's Restore purchases option](https://github.com/Itspredy/Talk-Jesus--Frontend/pull/13) on `codex/direct-hard-paywall` for owner review and merge. The change removes only the duplicate iOS restore action; scope and validation are documented below and in the PR.
- Documentation-only handoff update. Validation: Git whitespace/diff review; app checks were not repeated. No merge or release performed.

### Use the embedded paywall's Restore purchases option — 2026-10-09

- Removed the duplicate app-provided Restore purchases button and its unused restore handler from the iOS onboarding paywall. Screen 17 continues to load the RevenueCat offering directly, without a subscription-options selection screen; RevenueCat's existing restore control invokes the unchanged access-verifying completion callback.
- Made `PaywallFooter.onRestore` optional and render the separate restore button only when a callback is provided. Unsupported-platform fallback screens keep their existing callback and restore button. Errors, Retry, Terms, Privacy, Support, purchase/restore callbacks, entitlement checks, dismissal blocking, and cold-launch return to screen 12 are preserved.
- Scope: `src/components/onboarding-paywall.ios.tsx` and `src/components/paywall-footer.tsx` only, plus this required log. The plan animation, HTML files, RevenueCat dashboard design, dependencies, and other app screens are unchanged.
- Validation: both edited TSX files parsed without syntax errors; focused ESLint and Git whitespace checks passed. Full TypeScript still reports the same 11 known generated onboarding-route errors, with none in the changed files. Phone presentation and actual StoreKit restore remain for owner testing; the built-in Restore control is present per the owner's confirmation.
- PR #12 was already merged. This follow-up uses `codex/direct-hard-paywall` from current `origin/main` (`3b6d63f`) and a new PR for owner review; no merge or release performed.

### Record onboarding paywall PR handoff — 2026-10-09

- Recorded implementation commit `c2a643d` and [PR #12 — Enforce the onboarding paywall and animate plan preparation](https://github.com/Itspredy/Talk-Jesus--Frontend/pull/12) on `codex/hard-onboarding-paywall` for owner review and merge.
- This commit only updates the delivery log. The implementation, validation results, native-only scope, pending device checks, and blocked RevenueCat dashboard follow-up are detailed below and in the PR. Validation: documentation diff/whitespace review; no app checks repeated.

### Enforce the onboarding paywall and animate plan preparation — 2026-10-09

- Replaced screen 17's dismissible RevenueCat sheet with the current offering embedded full screen. Active `talkjesus_pro` access is verified before onboarding completion; cancellation, dismissal, purchase/restore errors, and missing access keep the gate locked. Restore, Terms, Privacy, Support, and retry states remain available. Swipe/back dismissal is blocked.
- Added cold-launch handling for unfinished onboarding saved at the paywall: existing subscribers complete onboarding after access verification; unpaid users return to screen 12 with answers and plan preserved and the benefits flag cleared. Failed checks show Retry. Foreground events, purchase dialogs, and legal links do not rewind the flow; already-completed onboarding keeps its current behavior. Completion and launch resets use a non-optimistic save so failed persistence cannot unlock access.
- Changed screen 11 to a shared four-second duration with a gold progress ring, continuously updated percentage, gently rotating/pulsing sun, and staggered existing answer rows. Reduced motion disables decorative animation. Progress holds below 100 percent until the plan save succeeds; failed saves expose Retry without repeating the four-second wait. Timers and animations are cleaned up when leaving.
- Scope: native Main App only, as explicitly approved; the older HTML demo remains unchanged. Existing RevenueCat design, packages, prices, and unrelated copy are preserved. No dependency manifest or lockfile changes.
- Validation: changed-file TypeScript syntax parsing and focused ESLint passed. Full TypeScript reports 11 existing generated onboarding-route type errors; an in-memory check of unchanged HEAD with the same local dependencies confirms the same 11 errors. Phone appearance, animation timing on device, StoreKit purchases/restores, and cold-launch behavior remain for owner testing.
- RevenueCat dashboard: browser access failed twice with "Unable to load browser request-header policy"; dashboard-configured close components could not be inspected or removed. The app ignores dismissal as an access grant and remounts the embedded paywall. Remove any close component in the active RevenueCat paywall design before release.
- Implementation commit: `c2a643d`. Branch: `codex/hard-onboarding-paywall`; [PR #12](https://github.com/Itspredy/Talk-Jesus--Frontend/pull/12) for owner review and merge. No merge or release performed.

### Correct read-aloud availability copy — 2026-09-30

- Updated Chat's status label, Settings voice-control descriptions and privacy explanation, and the Coming Soon audio card to distinguish the available tap-to-listen feature from future voice selection, speed control, auto-play, voice notes, and realtime calls. No speech behavior, purchase path, or privacy data flow changed.
- Updated the matching Chat and Coming Soon copy in `../Extras/html/talk-to-jesus-mvp.html` locally. The HTML preview is outside this Git repository and is not part of the PR; its existing preview-only audio controls remain available.
- Validation: focused ESLint passed for the three edited TSX files, the HTML inline script parsed, and `git diff --check` passed. Full TypeScript still reports the existing onboarding typed-route and locally missing RevenueCat-package errors. Phone presentation is for owner review.
- Implementation commit: `8e8e924`. Branch: `codex/speech-copy-accuracy`; [PR #11 — Correct read-aloud availability copy](https://github.com/Itspredy/Talk-Jesus--Frontend/pull/11) for owner merge into `main`.

### Record approved scope and owner-only merge workflow — 2026-09-29

- Updated root `AGENTS.md` and `Agents/CLAUDE.md` to require a stated edit scope and user approval before any additional code, copy, UI, behavior, removal, or refactor outside an explicit implementation request or approved plan. Agents must review diffs for unintended changes.
- Made the handoff rule explicit: commit and push to a working branch, open a PR for the user, and leave the merge to the user. This documents the owner's instruction for the current read-aloud feature and future work.
- Validation: documentation diff and Git whitespace check passed. No app code or HTML changed in this commit. Branch: `codex/chat-read-aloud`; [PR #10 — Add read aloud playback to Jesus chat replies](https://github.com/Itspredy/Talk-Jesus--Frontend/pull/10). The owner reviews and performs the merge.

### Keep speaker and saved-heart tap areas separate — 2026-09-29

- Narrowed only the facing sides of the two Chat reply buttons' invisible tap padding. Their visible spacing, saved-heart action, speaker action, and labels are unchanged; the tap areas no longer extend into one another across the seven-point gap.
- Validation: source layout and the supplied browser screenshot show separate visible icons; focused syntax and lint checks passed. Physical iPhone tap behavior and appearance remain for owner review. The HTML preview needed no change because its buttons have no expanded tap areas.
- Branch: `codex/chat-read-aloud`; dedicated PR remains to be opened. Do not merge without owner instruction.

### Pause read aloud while composing and resume at the same position — 2026-09-29

- Focusing or editing the Chat message field now pauses an active spoken Jesus reply through `expo-speech`. The reply's button changes to a play icon with a Resume reading label; tapping it resumes the paused utterance from its current position. Starting a different reply still begins that reply from the start, and leaving the conversation still stops playback.
- Added the matching focus, input, paused button, and resume behavior to the separate `../Extras/html/talk-to-jesus-mvp.html` preview. Existing chat copy and saved response controls remain unchanged.
- Validation: focused ESLint passed; no TypeScript errors were reported in the changed feature files; the HTML and inline JavaScript parsed; Git whitespace check passed. The full project TypeScript check still reports existing onboarding route-type and missing local RevenueCat package errors. Physical iPhone audio and appearance remain for owner review.
- Branch: `codex/chat-read-aloud`; dedicated PR remains to be opened. Do not merge without owner instruction.

### Add read aloud controls to Jesus replies — 2026-09-29

- Added a warm outlined speaker button beside the timestamp and saved heart on each Jesus reply in Chat. It changes to a stop icon and briefly scales and changes color while the device reads that reply through `expo-speech`; reduced-motion settings disable the transition.
- Starting another reply stops the first. Tapping the active reply stops it, and changing or leaving the conversation stops playback. Spoken text has its own markdown cleanup so the existing reply renderer remains unchanged.
- Matched the icon transition in the separate `../Extras/html/talk-to-jesus-mvp.html` browser preview, which is outside this Git repository. Existing chat copy, the saved-heart control, and the voice call control remain unchanged.
- Validation: focused ESLint passed for the changed TypeScript files; the HTML and inline JavaScript parsed; Git whitespace check passed. Full typecheck and Expo lint still report the existing onboarding route-type and missing local RevenueCat package errors. iPhone audio, silent-mode behavior, and appearance remain for owner review.
- Branch: `codex/chat-read-aloud`; dedicated PR to be opened. Do not merge without owner instruction.

### Add hosted legal and support links — 2026-09-29

- Added one source of truth for the hosted Privacy Policy, Privacy Choices, Terms of Use, and Support URLs. Settings now has accessible external links for all four destinations.
- Onboarding screen 17 now shows Terms, Privacy, and Support before the user opens the RevenueCat paywall, alongside the existing restore action. The RevenueCat dashboard setup guide records the Terms and Privacy links that must also be set on the purchase screen. The matching Settings links were added to the separate HTML demo, which is outside this Git repository.
- Validation: the three changed TypeScript files parsed with zero syntax errors; the HTML document and inline JavaScript parsed; `git diff --check` passed. Full TypeScript and Expo lint remain blocked by existing generated route-type mismatches and missing local RevenueCat packages. Native purchase/link presentation remains for owner verification.
- Implementation commit: `488c0da`. Branch: `updates-3`; [PR #9 — Updates](https://github.com/Itspredy/Talk-Jesus--Frontend/pull/9). Do not merge without owner instruction.

### Merge latest app branches into main — 2026-09-29

- Merged the current `codex/native-onboarding` branch into the latest `main`, bringing together the prior Updates work, native onboarding, 16 numbered onboarding routes, RevenueCat screen 17 and subscription management, and the prayer-time notification permission request. Existing Home, Chat, Daily, Settings, and privacy-copy updates remain in the combined app.
- The original `Main App` checkout's uncommitted Home, Chat, and Daily edits are already present in the merged history. Its older Settings version was superseded by the routed onboarding and subscription changes; the original worktree is preserved until local synchronization.
- Validation: Git merged without conflicts; TypeScript parsed all 59 source files with zero syntax errors, and Git found no whitespace errors. Phone appearance, notification permission, and purchases remain for owner verification.
- User explicitly requested that the latest app work be merged into `main`.

### Request iOS notification permission at prayer-time onboarding — 2026-09-29

- Added the SDK 57 `expo-notifications` dependency and request alert permission when the user taps Save prayer time on onboarding screen 10. Declining permission or a request failure does not block the flow; Skip for now does not request it.
- Added a short disclosure on the prayer-time screen that permission is requested on iPhone and no reminders are sent. No notification is scheduled, sent, or registered for push delivery.
- Affected files: onboarding flow, prayer-time screen, package manifest and lockfile. Validation: Expo lint passed; TypeScript passed with the unrelated CSS side-effect import check disabled. Standard TypeScript currently reports the existing missing declaration for `settings-theme.css`. Native permission UI and appearance remain for owner verification in a new build.
- Branch: `codex/notification-permission`; PR targets `codex/native-onboarding`. Merging remains with the owner.

### Resolve RevenueCat PR #6 merge conflict with 16-route onboarding — 2026-09-29

- Merged `codex/native-onboarding` after PR #5, kept both branches' history, and moved the RevenueCat paywall handoff into the new screen 17 route. The final benefits screen now saves paywall progress instead of completing onboarding; purchase, restore, or dashboard-enabled dismissal still leads to Home.
- Kept the old onboarding URL as the refactor's compatibility entry, and retained RevenueCat setup and Settings Customer Center changes. The separate HTML preview remains unchanged because this is a native route integration fix.
- Validation: local TypeScript and targeted ESLint passed; Git conflict markers and whitespace checks passed. Native purchase and appearance remain for owner verification.
- Branch: `codex/revenuecat-paywall`; update [PR #6 — Integrate RevenueCat onboarding paywall](https://github.com/Itspredy/Talk-Jesus--Frontend/pull/6). Merging remains with the owner.

### Record RevenueCat PR handoff — 2026-09-28

- Added the created PR #6 link and existing implementation commit hashes to the RevenueCat change log. The PR targets `codex/native-onboarding` so it contains only the subscription work layered on the 16-screen onboarding flow.
- Validation: documentation-only update; the implementation's TypeScript, Expo lint, state checks, and HTML inline-script syntax were already recorded below. Native purchases remain for owner verification.
- PR: [#6 — Integrate RevenueCat onboarding paywall](https://github.com/Itspredy/Talk-Jesus--Frontend/pull/6). Merging remains with the owner.

### Configure Apple public RevenueCat SDK key for production — 2026-09-28

- Added the owner-provided Apple public SDK key to the EAS production build profile. The development profile continues to use the separate Test Store key, and no secret REST API key was added to the app.
- Updated the setup guide to identify the configured release key and the remaining RevenueCat app and bundle-ID match check.
- Validation: static configuration and Git whitespace checks passed. RevenueCat dashboard ownership and native purchases remain for the owner to verify.
- Commit: `5c8c7ea`. Branch: `codex/revenuecat-paywall`; [PR #6 — Integrate RevenueCat onboarding paywall](https://github.com/Itspredy/Talk-Jesus--Frontend/pull/6). Merging remains with the owner.

### Integrate RevenueCat onboarding paywall and subscription management — 2026-09-28

- Installed the RevenueCat Purchases and UI SDKs plus Expo development client. Configured the provided Test Store key for development and required an Apple public SDK key for production builds.
- Added the current RevenueCat offering as onboarding screen 17 after the existing benefit screen. Dashboard close-button configuration controls soft dismissal; purchase and restore confirm `talkjesus_pro`. Saved progress resumes the paywall, while users already in Home remain admitted.
- Added Customer Center access in Settings, a retry and restore surface for paywall errors, and a dashboard setup guide for `monthly`, `yearly`, the entitlement, offering, and paywall. The separate local HTML demo has a matching Settings entry that states purchases are iPhone-only; that file is outside this Git repository.
- Validation: TypeScript, Expo lint, Git whitespace, HTML inline-script syntax, and existing onboarding/model state checks passed. Native purchase presentation and dashboard configuration remain for the owner to verify. Original checkout's uncommitted files were preserved in a separate worktree.
- Commit: `7ddcf69`. Dedicated branch: `codex/revenuecat-paywall`; [PR #6 — Integrate RevenueCat onboarding paywall](https://github.com/Itspredy/Talk-Jesus--Frontend/pull/6). Merging remains with the owner.

### Resolve PR #5 conflict with native onboarding — 2026-09-28

- Merged the latest `codex/native-onboarding` base into `codex/onboarding-16-routes` and preserved both branches' commit-log entries. The base branch's Home, Chat, Daily, Settings, and instruction updates merged without changing the 16 onboarding routes.
- Validation: TypeScript and Expo lint passed; Git reported no remaining conflict markers or whitespace errors. Phone routing and appearance remain for owner verification.
- PR: [#5 — Split onboarding into 16 Expo Router screens](https://github.com/Itspredy/Talk-Jesus--Frontend/pull/5). Merging the PR remains with the owner.

### Number onboarding route files by screen — 2026-09-28

- Renamed all 16 visible onboarding route files to `screen-01-welcome.tsx` through `screen-16-benefits.tsx`, retaining their descriptive names. Updated the route map so saved progress, Back, and Continue still resolve to the right screen.
- Kept Expo Router's required `_layout.tsx` name and added a small `index.tsx` entry redirect that preserves first-run resume and Settings replay. Screen content, assets, animation, and the archived paywall did not change.
- Validation: TypeScript and Expo lint passed; no stale old screen paths remained in `src`. Phone routing and appearance remain for owner verification.
- Branch: `codex/onboarding-16-routes`; update [PR #5](https://github.com/Itspredy/Talk-Jesus--Frontend/pull/5). Merging remains with the owner.

### Restore visible plan-preparation motion on screen 11 — 2026-09-28

- Replaced the nearly symmetrical sun text glyph with a gold SVG sun whose rotation is visible, and made the loading line fill across its measured width. It now follows the HTML reference's continuous five-second turn and six-second eased fill while the existing preparation timer runs.
- Kept reduced-motion behavior: the sun stays still and the line changes state when preparation completes. No screen copy, plan logic, route behavior, assets, or HTML changed.
- Validation: TypeScript and Expo lint passed; iPhone appearance and motion remain for owner verification.
- Branch: `codex/onboarding-16-routes`; update [PR #5](https://github.com/Itspredy/Talk-Jesus--Frontend/pull/5). Merging remains with the owner.

### Link the onboarding route refactor PR — 2026-09-28

- Recorded [PR #5](https://github.com/Itspredy/Talk-Jesus--Frontend/pull/5) and the implementation commit `293cedb` for the 16-route onboarding split. This documentation update changes no app behavior.
- Validation: the implementation commit passed TypeScript and Expo lint; no checks were needed for this link-only update. iPhone review remains with the owner.
- Branch: `codex/onboarding-16-routes`; merging remains with the owner.

### Split the 16-screen onboarding into Expo Router routes — 2026-09-28

- Moved each visible onboarding screen into its own route under `src/app/Screens/Onboarding/`, with shared visual controls and flow actions outside the route directory. The old onboarding URL is now a compatibility entry.
- Kept the saved `step` and `benefitSeen` format, required choices, optional skips, Back behavior, six-second preparation, plan export, restart, Settings replay, and subscription-free Home handoff. Route changes wait for the draft write, and a failed write restores the prior screen.
- Updated app entry, incomplete-user routing, and status-bar handling for the new routes. Screen copy, assets, HTML reference, and archived membership screen remain unchanged.
- Validation: TypeScript and Expo lint passed after generating the route files; source review covered all 16 route mappings and the flow actions. iPhone appearance and interactions remain for owner verification.
- Implementation commit: `293cedb`; dedicated branch `codex/onboarding-16-routes`, based on `codex/native-onboarding`; [PR #5](https://github.com/Itspredy/Talk-Jesus--Frontend/pull/5). Merging remains with the owner.

### Resolve PR #4 conflict with updates-2 — 2026-09-28

- Merged `updates-2` into `codex/native-onboarding` to clear the PR's conflict. Preserved both branches' commit-log entries and the base branch's Home, Chat, Daily, Settings, and instruction updates; the onboarding flow stays as implemented in this PR.
- Validation: Expo lint passed. TypeScript passed with `--noUncheckedSideEffectImports false`; the default check reports TS2882 for the existing `src/components/settings-theme.web.tsx` CSS side-effect import. Native phone appearance remains for owner verification.
- PR: [#4 — Convert HTML onboarding into native Expo flow](https://github.com/Itspredy/Talk-Jesus--Frontend/pull/4). Merging the PR remains with the owner.

### Remove onboarding paywall and require choice before Continue — 2026-09-28

- Archived the original native screen 17 membership JSX and informational actions in `docs/archive/onboarding-screen-17-membership.md`, then removed the paywall from the active Expo onboarding. Screen 16 now finishes into Home without a subscription, and progress shows 16 screens.
- Restored saved drafts from the removed paywall to the final benefit screen, removed the unused membership selection from new draft state, and kept Save my starting path and Start again on the plan screen.
- Continue now waits for a selected answer on every choice screen, including gender and age. Prefer not to say counts as a selection; the existing Skip for now actions remain available. The HTML reference and unrelated uncommitted app edits remain unchanged.
- Validation: TypeScript and Expo lint passed; nine model and onboarding-flow tests passed, including removed-paywall resume. Phone appearance and interaction remain for owner verification.
- Branch: `codex/native-onboarding`; update PR #4 with this focused flow change. Merging remains with the owner.

### Match onboarding screen 16 benefit layout to HTML reference — 2026-09-28

- Matched the native benefit screen to the supplied HTML reference with centered heading and intro, larger avatar and paper conversation bubbles, and three benefit rows with 48 px colored icon tiles, correct icon colors, chat dots, separators, typography, and spacing.
- Reused existing inline SVG icons and bundled artwork; no generated or replacement assets. Screen wording, navigation, and the HTML source remain unchanged.
- Validation: TypeScript and Expo lint passed; owner will review appearance on iPhone.
- Branch: `codex/native-onboarding`; update PR #4 with this focused visual fix. Merging remains with the owner.

### Correct onboarding story heading and remove its subtitle — 2026-09-28

- Removed “Illustrative stories for this experience.” from screen 13 while keeping both story cards and portraits unchanged.
- Made the screen 13 heading use a real line break. Corrected four other onboarding headings with the same literal `\n` rendering issue, without changing their wording.
- Validation: TypeScript and Expo lint passed; source check found no remaining JSX title attributes with literal newline escapes. Phone appearance remains for owner verification.
- Branch: `codex/native-onboarding`; update PR #4 with this focused copy and layout fix. Merging remains with the owner.

### Remove unsupported SVG accessibility prop from onboarding icons — 2026-09-28

- Removed `accessibilityElementsHidden` from the decorative onboarding SVG icons because `react-native-svg` forwards it to the web DOM and React reports an invalid-prop error.
- The choice text remains the accessible label. No image, screen copy, or navigation behavior changed.
- Validation: no remaining uses of the prop in `src`; TypeScript and Expo lint passed. Phone appearance remains for owner verification.
- Branch: `codex/native-onboarding`; update PR #4 with this focused fix. Merging remains with the owner.

### Fix paper textures overflowing onboarding cards — 2026-09-28

- Constrained cream and blue paper artwork to each onboarding card and chat bubble. This fixes the source-size textures covering neighboring text in Expo web and keeps option icons above the paper.
- Kept the original PNGs and screen content. Updated the chat preview shadow on web to avoid the deprecated shadow-style warning while retaining native shadows.
- Validation: inspected the welcome conversation and goal choice cards in Expo web; TypeScript and Expo lint passed. Phone appearance remains for owner verification.
- Branch: `codex/native-onboarding`; update PR #4 with this focused fix. Merging remains with the owner.

### Rebuild the HTML onboarding as a native 17-screen flow — 2026-09-28

- Replaced the three-slide Expo introduction with the 17-screen HTML sequence, including its choices, plan, preview conversations, illustrative graph and stories, membership preview, and subscription-free route to Home.
- Added saved onboarding progress and older-data normalization without changing existing conversations. Bundled the existing Sarah and Daniel portrait files, loaded DM Sans 600, and added Expo Sharing for the JSON starting-path export.
- Kept `Extras/html/Onboarding.html` unchanged. Adapted only browser/standalone wording for the native app; reminders and purchases remain unconnected.
- Validation: TypeScript and ESLint passed; eight focused state and plan tests passed. Native phone appearance and the share sheet remain for owner verification.
- Dedicated branch: `codex/native-onboarding`; open a feature PR targeting `updates-2` so earlier uncommitted changes remain separate. Do not merge without owner instruction.

### Correct misleading claims across the app — 2026-09-28

- Audited Home, Chat, Daily, Settings, onboarding, history, the Coming Soon page, and the app's chat/storage paths against visible copy.
- Replaced the time-dependent fixed greeting with "Welcome" and renamed the static verse/reflection/prayer content so it no longer implies daily rotation. The Home bell now opens the reflection screen instead of presenting a fake notification toast.
- Removed the verification badge beside the Jesus chat persona and changed the presence/typing labels to identify an AI text conversation. Removed the production-facing "Expo app preview" version detail.
- Clarified that clearing local conversations cannot retract text already sent to the AI backend. Matching copy and bell behavior were updated in the local HTML demo, which is outside the Main App Git repository.
- Validation: TypeScript and Expo lint passed in the `updates-2` checkout; HTML inline-script syntax passed during the original edit. Backend availability and phone/browser appearance remain unverified.
- Branch: `updates-2`; add this focused commit to [PR #3 — Updates](https://github.com/Itspredy/Talk-Jesus--Frontend/pull/3). Main remains unchanged.

### Correct privacy explanation for live text chat — 2026-09-28

- Fixed the Settings privacy dialog, which incorrectly said replies were simulated and the backend was disconnected. It now explains that sent text and relevant recent conversation context go to the configured AI backend, while conversations and preferences remain stored locally and provider keys stay server-side.
- Clarified that the native app retains an unsent message for retry when the service is unavailable. Updated the local HTML demo's privacy dialog and disclosure to state its actual backend-first behavior and local example-reply fallback.
- Affected areas: Settings privacy copy, HTML demo privacy copy, and this commit log. No chat transport or stored-data behavior changed. The HTML demo is outside the Main App Git repository and is updated locally.
- Validation: TypeScript and HTML inline-script syntax checks passed. Live backend operation and phone/browser presentation remain for user verification.
- Branch: `updates-2`, for a new `Updates` PR; main remains unchanged.

### Add Coming Soon page with Home and Daily navigation — 2026-09-27

- Added `src/app/Screens/coming-soon.tsx` with the matching HTML page's introduction and three feature cards: photo/camera/voice-note messages, realtime voice/spoken replies/style/speed/autoplay, and reminders/saved reflections/guided prayer.
- Added Coming Soon to the Home menu and Explore what's coming to Daily. The new screen includes Back to home, Keep talking, and the existing bottom navigation, with scroll clearance for device safe areas.
- Preserved the existing text-only feature gates; this informational page does not activate planned capabilities. No dependencies or saved-data changes.
- The matching HTML page and its entry points were added locally in `../Extras/html/talk-to-jesus-mvp.html` during the preceding step. That file is outside this repository and is not included in the frontend commit or PR.
- Validation: TypeScript passed after refreshing Expo's ignored generated route types; ESLint passed for `src`. Fixed JSX apostrophe lint errors in the new headings/button. Existing full-repository ESLint errors in `scripts/asset-manifest.cjs` and `scripts/reference-server.cjs` concern `__dirname` and are outside this change. Phone/browser appearance and runtime navigation remain for user verification.
- Dedicated branch: `codex/coming-soon-page`; new PR requested by the owner. Merging remains with the owner.

### Require complete summaries for every commit and PR — 2026-09-27

- Updated `Agents/comit.md` to require concrete change, fix, behavior, affected-area, and validation summaries for all commits and PRs.
- Required PR descriptions to stay current as commits are added, and descriptive merge summaries when merging is explicitly authorized.
- Expanded [PR #1 — Updates](https://github.com/Itspredy/Talk-Jesus--Frontend/pull/1) to describe its complete changes: branch/PR workflow rules, neutral Home/Settings/chat copy, app/demo parity instructions, and these summary rules.
- Validation: documentation-only change; no app code changed. Previously recorded TypeScript and HTML syntax checks cover the name-removal commit; phone/browser appearance remains for user verification.

### Remove hardcoded personal name and require app/demo parity — 2026-09-27

- Removed Kunal from Home, Settings, and the initial chat greeting in both the app and HTML demo; used matching neutral copy.
- Added a root AGENTS.md rule to maintain matching features, copy, main layouts, and interactions in both versions.
- The HTML demo was updated locally outside the Main App Git repository. Existing saved conversations are preserved.
- Validation: TypeScript and HTML inline-script syntax checks passed; phone/browser appearance remains for user verification.

### Route all changes through the Updates PR — 2026-09-27

- Replaced the direct-to-main rule with a branch and PR workflow in both AGENTS.md files and this log.
- Small changes go into the open `Updates` PR; major updates get their own feature branch and PR. Merging remains with the user.
- Validation: documentation-only change; no app code changed.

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
