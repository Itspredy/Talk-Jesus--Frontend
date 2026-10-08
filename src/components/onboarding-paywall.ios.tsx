import { useCallback, useEffect, useRef, useState } from "react";
import { ActivityIndicator, View } from "react-native";
import RevenueCatUI from "react-native-purchases-ui";
import type { PurchasesOffering } from "react-native-purchases";
import {
  getOnboardingOffering,
  hasSubscriptionAccess,
  restoreSubscription,
} from "@/services/revenuecat";
import { PaywallFooter } from "./paywall-footer";
import { colors } from "./theme";
import { Copy } from "./ui";

export function OnboardingPaywall({
  onContinue,
}: {
  onContinue: () => Promise<void>;
}) {
  const [offering, setOffering] = useState<PurchasesOffering | null>(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [presentation, setPresentation] = useState(0);
  const inProgress = useRef(false);
  const mounted = useRef(false);
  const continueRef = useRef(onContinue);
  useEffect(() => {
    continueRef.current = onContinue;
  }, [onContinue]);

  const run = useCallback(async (action: () => Promise<void>) => {
    if (inProgress.current) return;
    inProgress.current = true;
    setBusy(true);
    setError(null);
    try {
      await action();
    } catch (cause) {
      if (mounted.current)
        setError(
          cause instanceof Error
            ? cause.message
            : "Subscriptions could not be loaded. Please try again.",
        );
    } finally {
      inProgress.current = false;
      if (mounted.current) setBusy(false);
    }
  }, []);

  const load = useCallback(
    () =>
      run(async () => {
        if (await hasSubscriptionAccess()) {
          if (mounted.current) await continueRef.current();
          return;
        }
        const current = await getOnboardingOffering();
        if (mounted.current) setOffering(current);
      }),
    [run],
  );

  useEffect(() => {
    mounted.current = true;
    void load();
    return () => {
      mounted.current = false;
    };
  }, [load]);

  function verifyAccess() {
    void run(async () => {
      if (mounted.current) await continueRef.current();
    });
  }

  function restore() {
    void run(async () => {
      if (!(await restoreSubscription())) {
        throw new Error(
          "No active subscription was found for this Apple Account.",
        );
      }
      if (mounted.current) await continueRef.current();
    });
  }

  return (
    <View style={{ flex: 1, backgroundColor: colors.cream }}>
      <View style={{ flex: 1 }}>
        {offering ? (
          <RevenueCatUI.Paywall
            key={presentation}
            style={{ flex: 1 }}
            options={{ offering, displayCloseButton: false }}
            onPurchaseStarted={() => {
              setBusy(true);
              setError(null);
            }}
            onRestoreStarted={() => {
              setBusy(true);
              setError(null);
            }}
            onPurchaseCompleted={verifyAccess}
            onRestoreCompleted={verifyAccess}
            onPurchaseCancelled={() => setBusy(false)}
            onPurchaseError={({ error: cause }) => {
              setBusy(false);
              setError(cause.message);
            }}
            onRestoreError={({ error: cause }) => {
              setBusy(false);
              setError(cause.message);
            }}
            onDismiss={() => {
              // Dashboard close actions must never complete onboarding or navigate.
              setBusy(false);
              setError(
                "An active subscription or trial is required to continue.",
              );
              setPresentation((value) => value + 1);
            }}
          />
        ) : (
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
              padding: 24,
              gap: 16,
            }}
          >
            {busy ? (
              <ActivityIndicator color={colors.blueDark} />
            ) : (
              <Copy style={{ textAlign: "center" }}>
                Subscription options could not be loaded.
              </Copy>
            )}
          </View>
        )}
        {offering && busy && (
          <View
            accessibilityLabel="Checking subscription"
            style={{
              position: "absolute",
              inset: 0,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "#fffaf0b3",
            }}
          >
            <ActivityIndicator color={colors.blueDark} />
          </View>
        )}
      </View>
      <PaywallFooter
        busy={busy}
        error={error}
        onRestore={restore}
        onRetry={() => void load()}
        onError={setError}
      />
    </View>
  );
}
