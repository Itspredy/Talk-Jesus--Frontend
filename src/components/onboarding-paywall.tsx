import { View } from "react-native";
import { Copy } from "./ui";
import { PaywallFooter } from "./paywall-footer";
import { useState } from "react";

// The actual RevenueCat paywall lives in onboarding-paywall.ios.tsx.
// Unsupported platforms must never simulate subscription access.
export function OnboardingPaywall(_props: { onContinue: () => Promise<void> }) {
  const message = "Subscriptions are available in the iPhone app.";
  const [error, setError] = useState<string | null>(null);
  return (
    <View style={{ flex: 1 }}>
      <View style={{ flex: 1, justifyContent: "center", padding: 24 }}>
        <Copy style={{ textAlign: "center" }}>{message}</Copy>
      </View>
      <PaywallFooter
        busy={false}
        error={error}
        onRestore={() => setError(message)}
        onRetry={() => setError(message)}
        onError={setError}
      />
    </View>
  );
}
