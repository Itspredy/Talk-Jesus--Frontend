# Frontend review — 2026-09-26

The Expo/React Native frontend is implemented for owner review. This is not a production-readiness claim or a claim that every Phase 1 gate has passed.

## Current scope

Text chat is the main feature. The app includes Home, Chat, History, Daily, Settings and three onboarding slides. Messages, drafts, hearts, local history, saved verse and settings use the shared persistent store.

Photos, camera capture, voice notes, spoken replies, voice preferences and realtime calls remain Coming Soon. Their visible controls do not activate capture or speech. Reminders remain previews.

## Observed normal checks

- Fresh onboarding, completion and replay; Home navigation/menu feedback.
- Development-fixture message sending, reply display, retained messages/drafts/hearts, new conversation and History search/reopening.
- Daily save/unsave, reload and contextual chat draft.
- Settings persistence, privacy dialog and disposable-content clear/cancel workflow.
- Coming Soon feedback for media/calls and spoken-reply preferences.
- Reference comparisons saved for Home at 375/390/430, Daily at 390/430, Settings and History at 375/430, and Chat at 390. Content differences limit the Chat/History comparisons.
- TypeScript/lint passed at the text-only change; the latest production web export completed with eight routes (output 6d71e1).

See verification.md and implementation-progress.md for exact evidence and limitations. No live backend request was made.

## Deferred or unverified

The owner requested normal checks now and deferred further History checking/refinement. The small This week grouping source edit was already made before that instruction; it has not been browser-verified with older threads. Further visual/enlarged-text coverage, real clipboard contents/native sharing and intensive everyday-user scenarios are not passed.

Physical iPhone SQLite/relaunch/deletion, keyboard/safe areas, accessibility, no-audio/no-capture behavior, signed installation and TestFlight remain pending. The provisional icon/store identity still need owner review.

## Backend discussion before live connection

The existing example configuration names https://talk-to-jesus-api-staging.talkjesusbackend.workers.dev. This address is a configuration candidate, not proof the service is currently healthy or approved for this next step.

Confirm the intended backend destination and whether to proceed with connection after reviewing the frontend. Then wire the existing typed /api/v1/chat client, preserve local content and request identity, update privacy/development copy truthfully, and run the agreed intensive tests with synthetic content and bounded requests. Keep provider credentials on the server. Do not publish or submit the app.
