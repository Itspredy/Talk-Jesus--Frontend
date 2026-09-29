import { useRef, useState } from "react";
import { Pressable, View } from "react-native";
import { Button, Copy } from "@/components/ui";
import { colors, fonts } from "@/components/theme";
import { legalLinks, openLegalLink } from "@/services/legal-links";
import {
  presentOnboardingPaywall,
  restoreSubscription,
} from "@/services/revenuecat";

export function OnboardingPaywall({ onContinue }: { onContinue: () => Promise<void> }) {
  const inProgress = useRef(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function open() {
    if (inProgress.current) return;
    inProgress.current = true;
    setBusy(true);
    setError(null);
    try {
      // A dashboard close button makes this a soft paywall. Without one, the
      // customer remains in RevenueCat's paywall until purchase or restore.
      await presentOnboardingPaywall();
      await onContinue();
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Could not open subscriptions. Try again.");
    } finally {
      inProgress.current = false;
      setBusy(false);
    }
  }

  function openSite(url: (typeof legalLinks)[keyof typeof legalLinks]) {
    void openLegalLink(url).catch(() => setError("Could not open the page. Please try again."));
  }

  async function restore() {
    if (inProgress.current) return;
    inProgress.current = true;
    setBusy(true);
    setError(null);
    try {
      if (await restoreSubscription()) await onContinue();
      else setError("No active subscription was found for this Apple Account.");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Restore failed. Try again.");
    } finally {
      inProgress.current = false;
      setBusy(false);
    }
  }

  return (
    <View style={{ flex: 1, justifyContent: "center", gap: 16 }}>
      <Copy style={{ fontFamily: fonts.display, fontSize: 35, color: colors.ink, textAlign: "center" }}>
        Your next step
      </Copy>
      <Copy style={{ textAlign: "center", color: colors.soft }}>
        Choose how you would like to continue.
      </Copy>
      {error && (
        <Copy accessibilityRole="alert" style={{ color: "#a8443d", textAlign: "center" }}>
          {error}
        </Copy>
      )}
      <Button onPress={() => void open()} disabled={busy}>
        {busy ? "Opening options…" : "View subscription options"}
      </Button>
      <Button secondary onPress={() => void restore()} disabled={busy}>
        Restore purchases
      </Button>
      <View style={{ flexDirection: "row", justifyContent: "center", flexWrap: "wrap", gap: 18, marginTop: 4 }}>
        <Pressable accessibilityRole="link" onPress={() => openSite(legalLinks.terms)}>
          <Copy style={{ color: colors.blueDark, textDecorationLine: "underline", fontSize: 12 }}>Terms of Use</Copy>
        </Pressable>
        <Pressable accessibilityRole="link" onPress={() => openSite(legalLinks.privacy)}>
          <Copy style={{ color: colors.blueDark, textDecorationLine: "underline", fontSize: 12 }}>Privacy Policy</Copy>
        </Pressable>
        <Pressable accessibilityRole="link" onPress={() => openSite(legalLinks.support)}>
          <Copy style={{ color: colors.blueDark, textDecorationLine: "underline", fontSize: 12 }}>Support</Copy>
        </Pressable>
      </View>
    </View>
  );
}
