# Talk to Jesus — Expo iOS app

The approved implementation plan is `../Extras/Doc's/Phase1.md`; the visual reference is `../Extras/html/talk-to-jesus-mvp.html`. Real React Native screens use Expo SDK 57, Expo Router and bundled artwork/fonts.

Text chat is the primary feature. Photos, camera capture, recorded voice notes and realtime calls remain Coming Soon by the owner's latest decision. Daily reminder controls are previews only. Spoken replies and their voice style/speed/autoplay settings are also Coming Soon. This release communicates through text only.

## Development

Install the locked dependencies with `bun install`, then run `bunx expo start --web --port 8081`. `.env.development` connects chat to the Cloudflare staging backend. Set `EXPO_PUBLIC_CHAT_MODE=fixture` only for development demo replies. These are labelled in Chat and cannot run in production mode. Start the read-only reference with `node scripts/reference-server.cjs` (port 8790).

Chat uses the typed text-only `/api/v1/chat` client in `src/services/chat-api.ts`, connected through `src/state/app-store.ts`. Restart Expo after changing the environment files. Only the public endpoint belongs in Expo environment variables. Provider secrets stay on the backend. Retain one installation ID and a stable request key per failed send/retry when enabling integration.

Native persistence uses SQLite; Expo web uses local browser storage. Fresh installs have no invented conversations. Clear local conversations resets local user content and preferences with confirmation.

## Checks and evidence

Run `bunx tsc --noEmit`, `bun run lint`, and `node --experimental-strip-types --test src/state/model.test.mjs src/state/store-core.test.mjs src/services/chat-api.test.mjs` at meaningful milestones. Tests use local fixtures/mocked transport, not a live provider.

Check the running screens as a user in the in-app browser after batches of 2–3 screens. Follow `docs/implementation-progress.md` and `docs/verification.md` for actual results and pending gates. Regenerate the exact-copy artwork manifest with `node scripts/asset-manifest.cjs`.

## Release handoff

No app has been published or submitted. The app name/scheme and provisional icon now use Talk to Jesus artwork; the owner must approve store identity, bundle identifier, signing/EAS project, final icon, support/privacy URLs and metadata. Native build preparation must use SDK-compatible tooling and validate the exported build; configuration alone is not native proof.

Physical iPhone checks still include keyboard/safe areas, Dynamic Type/VoiceOver, SQLite/relaunch/deletion, voice controls remaining Coming Soon without audio activation, native sharing, real backend text, and installation. TestFlight and production-backend gates precede App Store readiness. After frontend review and agreed backend connection, run the intensive everyday-user scenarios in Phase1.md and fix/retest failures.
