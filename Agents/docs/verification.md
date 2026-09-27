# Verification

Record actual observations only. Browser results never establish native proof.

## Pending native release gates

- iPhone safe areas, keyboard, Dynamic Type and VoiceOver.
- Photo/camera/voice-note/call controls must show Coming Soon without requesting permissions on iPhone.
- Spoken replies and voice settings show Coming Soon without activating audio on iPhone.
- SQLite persistence, deletion and restart (new media capture/files are outside this release scope).
- Native sharing and real device staging text.
- EAS signed build installation, TestFlight, Phase 2 production release gate.
- Owner-approved store identity, support/privacy URLs, icon and final release review.

## History/Daily partial browser verification — 2026-09-26

Observed in the running Expo app at localhost:8081 using the in-app browser:
- History filtered to no matches, then found the existing test conversation for overwhelmed.
- Selecting that conversation restored its actual messages, saved heart and draft.
- Daily rendered the approved illustration, verse, reflection and prayer.
- Save changed to Saved and remained Saved after a full reload.
- Talk about it opened the current Chat and persisted its Psalm 34:18 draft.
- TypeScript and lint exit 0 at this milestone.

Evidence: evidence/daily-initial-desktop.png. Pending: 375/390/430 reference comparisons, multiple distinct threads, media persistence, copy failure/success, unsave/offline, Settings and native verification. These observations do not complete checkpoint B or establish native behavior.

## Settings/Coming Soon partial checkpoint — 2026-09-26

In-app browser observed preferences surviving reload (Calm, reminder off, 09:30), privacy details, and deletion cancellation preserving chat/heart/draft. Voice-note and photo actions show Coming Soon with no capture prompt. Corrected dark web controls and visually rechecked. Evidence: evidence/settings-initial-desktop.png. TypeScript/lint and nine model/client tests passed. Deletion, speech runtime, replay, other overlays and matched-width comparisons remain pending; checkpoint C is not passed.

## Visual comparison limitation — 2026-09-26

The viewport capability accepted 390x844 but read-only DOM observations still showed 681x956 for the app and 1280x720 for the reference. Exact-width comparison was not established. Corrected the source-evidenced Daily serif typography, inspected the running result, and saved evidence/daily-typography-corrected.png. This does not prove pixel parity or all required widths. Temporary overrides were reset.

Five artwork copies were verified against originals by SHA-256; docs/asset-manifest.json records actual dimensions/source/purpose. No icon/native-readiness approval is implied by provisional branding.

Production web export completed successfully (session 22734, exit 0): Home, Chat, History, Daily, Settings and onboarding routes exported to dist with settings CSS and bundled JS. TypeScript and lint in the same milestone emitted no errors. Export proves bundle/static-route generation only; production chat remains truthfully disconnected pending frontend review, and runtime/native/visual gates remain pending.

## Latest grouped browser results — 2026-09-26

Verified in the running Expo web fixture preview: timeout message retention/retry/reload without duplicate message; two completed conversations in History, filtering and original-thread reopening with saved heart; Home/Daily/Settings navigation; contained Privacy dialog and Escape dismissal restoring focus.

Evidence: evidence/chat-retry-reloaded.png and evidence/privacy-contained-overlay.png. Detailed scenarios and limitations are in implementation-progress.md under Grouped text/history/overlay browser checkpoint.

Current code: TypeScript passed (83f53a); 14 automated tests passed (727da8); ESLint passed after fixing the new overlay's effect lifecycle (40a631). These results do not cover real backend, native behavior, exact viewport parity, speech runtime, actual UI deletion or concurrent pending-thread UI. Those remain pending.

Settings/onboarding milestone: labelled web selectors/switches observed; Slow preference and reminder-on persisted after refresh; complete three-slide replay, Back and return to Home passed. Corrected slide 2 Coming Soon copy. Evidence: evidence/settings-labelled-controls.png. Scrollable dialog/native accessibility implementations are present but their narrow-layout/native checks remain pending. See implementation-progress.md for exact check boundaries.

Home reference comparisons now have paired 375x812, 390x844 and 430x932 screenshots in evidence/home-{app,reference}-{375,390,430}.png. Actual DOM dimensions were verified. Normal status height, preview notch, Georgia verse text and distinctive reference icons were corrected. These are Home-specific comparisons, not full-app parity or native proof. See the latest implementation-progress.md milestone for remaining limitations.

Daily/chat checkpoint: Daily 390px comparison corrected; unsave/reload and Psalm-context draft verified. Camera/note/call Coming Soon feedback observed; no capture flow opened. Delayed-thread journey reopened the correct message/reply, and corrected save-heart action worked. Prayer copy feedback passed, clipboard contents unverified (browser read empty). Evidence: daily-{app,reference}-390.png, chat-{app,reference}-390.png and chat-delayed-original-thread.png. Current TypeScript/lint and eight-route production web export passed; full frontend/native/backend gates remain pending. Details and timing limitations are in implementation-progress.md.

First-launch/deletion milestone: isolated localhost:8081 QA origin opened onboarding and initially empty History. Disposable message/draft/heart/verse and preferences were retained on Cancel, then removed/reset through Clear now. Empty History survived reload; Daily was unsaved; new Chat had only its fresh unsaved greeting and empty composer. Normal 127.0.0.1 preview retained its previous content. Evidence: qa-first-launch-onboarding-375.png, qa-clear-cancel-preserves-content.png, qa-cleared-history-after-reload.png. These are browser-storage checks, not native SQLite/deletion proof. See implementation-progress.md for isolated workflow and recovered navigation delays.

Optional speech/long text milestone: speech cleanup now handles blur/thread/preferences; voice lookup is bounded and optional speech no longer holds text sending busy. Disposable long text/180-character unbroken URL wrapped at 375px with loaded paper cards and enabled composer. Evidence: qa-long-text-chat-375.png. Text fixture reply with autoplay on was observed, but audible playback/pitch/speed/device audio behavior remain unverified. TypeScript and corrected lint passed; backend still disconnected.

Copy/menu milestone: copied feedback now checks Expo Clipboard's boolean success result. Contents remain unverified because browser automation's virtual clipboard cannot paste page-copied data. Home notification/all three menu destinations checked; corrected reference sheet styling and attachment wording observed; Choose a photo still reports Coming Soon. Evidence: home-menu-corrected.png. TypeScript/lint passed. Full width/enlarged-text, final export, native/manual clipboard and speech checks remain pending.

Settings/History 375px milestone: profile/banner/preferences and History square sunrise artwork/section spacing corrected. Paired screenshots in evidence/settings-{app,reference}-375.png and history-{app,reference}-375.png. Different History content limits comparison. Lower Settings disclosure needs visual verification. TypeScript/lint passed; latest production export, remaining widths/enlarged text and native/backend gates remain pending.

Wider-screen batch: Daily/Settings/History compared at confirmed 430x932; paired screenshots saved. Lower Settings disclosure/trash inspected at 375px (settings-disclosure-375.png). History content differs and This week date grouping remains to review. Refreshed eight-route production web export passed (45265). Remaining width/enlarged-text/full-journey, manual speech/clipboard and native/backend gates are not passed.

Normal walkthrough: Home -> Chat -> new thread -> fixture send/reply -> History search -> correct thread reopening -> Daily passed with synthetic QA content. Voice notes remained Coming Soon. Screenshot normal-walkthrough-chat.png. This was not intensive testing and proves no live backend/native behavior.

Owner text-only scope supersedes optional speech playback checks: Chat has no speech activation, voice settings now report Coming Soon. Normal browser click confirmed feedback (settings-text-only-coming-soon.png); TypeScript/lint passed. Existing native gates should test no audio activation rather than speech playback.
