# RevenueCat setup for Talk to Jesus

The iOS app presents the **current RevenueCat offering** after the existing 16 onboarding screens. The native RevenueCat paywall is screen 17. Its design, prices, close button, and experiments are controlled in RevenueCat; the app does not hardcode a paywall layout.

## 1. SDK and development build

The SDK was installed from `Main App` with:

```sh
npx expo install react-native-purchases react-native-purchases-ui
npx expo install expo-dev-client
```

`eas.json` supplies the provided Test Store key to the `development` profile. For a local development build, copy the RevenueCat test key from `.env.example` into an ignored `.env.development` file. Then create an iOS development build and run Metro:

```sh
npx eas-cli@latest build --platform ios --profile development
npx expo start --dev-client
```

Expo Go can preview SDK logic but cannot perform real native purchases. A new development build is needed after installing native packages.

## 2. RevenueCat dashboard

1. In the same RevenueCat project as the provided `test_` key, create Test Store subscription products with identifiers `monthly` and `yearly` and their matching durations.
2. Create entitlement `talkjesus_pro`. Attach both products to it.
3. Create an offering with `$rc_monthly` and `$rc_annual` packages pointing to the matching Test Store products, and make that offering **current**.
4. Build and publish a current RevenueCat Paywall for that offering. The first-run app gate requires verified access even if the dashboard paywall can be dismissed. Include RevenueCat's own **Restore purchases** action. In the paywall editor, set its Terms of Use link to `https://talk-to-jesus-public.vercel.app/terms` and Privacy Policy link to `https://talk-to-jesus-public.vercel.app/privacy`, then confirm both open from the actual purchase screen. These dashboard links cannot be set by the app's Settings or onboarding links alone.
5. Configure Customer Center in the dashboard if your RevenueCat plan supports it. The Settings action opens it; an unavailable Customer Center shows an error instead of changing app access.

For an App Store build, create the matching **Apple App Store** subscriptions in App Store Connect under one subscription group, connect that app to RevenueCat using bundle ID `com.Talkjesus.app`, and attach the Apple products to the same entitlement and offering packages. Product identifiers and prices are dashboard/store configuration, not code constants.

## 3. Production key

The Apple **public SDK key** (`appl_...`) supplied by the owner is configured in the EAS `production` build profile as `EXPO_PUBLIC_REVENUECAT_APPLE_API_KEY`. The production build profile checks this key and rejects a missing or Test Store key. Confirm in RevenueCat that the key belongs to the Apple app with bundle ID `com.Talkjesus.app` before submitting. `EXPO_PUBLIC_` values are included in the app bundle, so do not put a RevenueCat secret API key here.

## 4. App behavior and code

- `src/services/revenuecat.ios.ts` configures the SDK once, retrieves `CustomerInfo`, checks `talkjesus_pro`, opens the current offering's paywall, restores purchases, and presents Customer Center.
- Screen 17 opens the current RevenueCat paywall directly. The built-in RevenueCat Restore action is the restore path inside that purchase screen; the app does not add a duplicate iOS Restore footer.
- Completed onboarding remains a navigation record. Chat access is rechecked at launch, foreground, customer-info updates, and before paid sends. Expiration or revocation blocks new AI replies while local history, Settings, support, and Restore remain available. The backend independently checks the `talkjesus_pro` entitlement before Groq requests.

The browser app and standalone HTML onboarding are previews; they do not perform native purchases or claim that a subscription was restored.

References: [Expo installation](https://www.revenuecat.com/docs/getting-started/installation/expo), [displaying paywalls](https://www.revenuecat.com/docs/tools/paywalls/displaying-paywalls), [Test Store](https://www.revenuecat.com/docs/test-and-launch/sandbox/test-store), [Customer Center](https://www.revenuecat.com/docs/tools/customer-center/customer-center-react-native).
